/** Employees, assigned to installation and service tickets. */
import { Employee } from '../models/Employee.js';
import { InstallationRequest } from '../models/InstallationRequest.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { ApiError } from '../utils/ApiError.js';
import { assertUnchanged } from '../utils/concurrency.js';
import { logActivity } from './activity.service.js';
import { removeAsset, storeFile } from './storage.service.js';

const MAX_EMPLOYEES = 500;
const OPEN = { status: { $in: ['scheduled', 'in_progress'] } };

/** What the admin panel shows. */
export const presentEmployee = (e) => ({
  _id: e._id,
  name: e.name,
  contactNumber: e.contactNumber,
  email: e.email,
  photo: e.photo?.url ?? '',
  isActive: e.isActive,
  updatedAt: e.updatedAt,
});

/** All employees, active first, each with their open tickets. */
export async function listEmployees() {
  const employees = await Employee.find().sort({ isActive: -1, name: 1 }).limit(MAX_EMPLOYEES).lean();
  const counts = await Promise.all(
    [InstallationRequest, ServiceRequest].map((Model) =>
      Model.aggregate([{ $match: { ...OPEN, 'assignee.employee': { $ne: null } } }, { $group: { _id: '$assignee.employee', n: { $sum: 1 } } }]),
    ),
  );
  const open = new Map();
  for (const { _id, n } of counts.flat()) open.set(String(_id), (open.get(String(_id)) ?? 0) + n);
  return employees.map((e) => ({ ...presentEmployee(e), openTickets: open.get(String(e._id)) ?? 0 }));
}

async function load(id) {
  const employee = await Employee.findById(id);
  if (!employee) throw ApiError.notFound('Employee not found');
  return employee;
}

const storePhoto = (file) => (file ? storeFile(file, { folder: 'employees', maxWidth: 512 }) : null);

export async function createEmployee({ requestId, removePhoto, updatedAt, ...input }, file, actor) {
  // Already saved by an earlier try.
  const repeat = requestId && (await Employee.findOne({ requestId }));
  if (repeat) return presentEmployee(repeat);
  if ((await Employee.estimatedDocumentCount()) >= MAX_EMPLOYEES) throw ApiError.badRequest(`Up to ${MAX_EMPLOYEES} employees can be added`);
  const photo = await storePhoto(file);
  try {
    const employee = await Employee.create({ ...input, requestId, ...(photo && { photo }) });
    logActivity({ action: 'employees.create', entity: 'employees', entityId: employee._id, label: employee.name, summary: 'Employee added', actor });
    return presentEmployee(employee);
  } catch (err) {
    await removeAsset(photo);
    const saved = err?.code === 11000 && requestId && (await Employee.findOne({ requestId }));
    if (saved) return presentEmployee(saved);
    throw err;
  }
}

export async function updateEmployee(id, { removePhoto, updatedAt, requestId, ...input }, file, actor) {
  const employee = await load(id);
  assertUnchanged(employee, updatedAt, 'employee');
  const photo = await storePhoto(file);
  const previous = photo || removePhoto ? employee.photo?.toObject?.() : null;
  Object.assign(employee, input);
  if (photo) employee.photo = photo;
  else if (removePhoto) employee.photo = {};
  try {
    await employee.save();
  } catch (err) {
    await removeAsset(photo);
    throw err;
  }
  await removeAsset(previous);
  logActivity({ action: 'employees.update', entity: 'employees', entityId: employee._id, label: employee.name, summary: 'Employee updated', actor });
  return presentEmployee(employee);
}

/** Tickets keep the name, number and email the employee had when assigned. */
export async function deleteEmployee(id, actor) {
  const employee = await load(id);
  await employee.deleteOne();
  await removeAsset(employee.photo);
  logActivity({ action: 'employees.delete', entity: 'employees', label: employee.name, summary: 'Employee deleted', actor });
}

/** The employee to assign. Refuses one that is missing or inactive. */
export async function assignableEmployee(id, session = null) {
  const employee = await Employee.findById(id).session(session).lean();
  const message = !employee ? 'This employee no longer exists. Select another one.' : !employee.isActive ? 'This employee is inactive. Select another one.' : '';
  if (message) throw ApiError.badRequest(message, [{ field: 'assignedTo', message }]);
  return employee;
}

/** Current details of assigned employees, by id. */
export async function employeesById(ids) {
  const list = await Employee.find({ _id: { $in: ids.filter(Boolean) } }).lean();
  return new Map(list.map((e) => [String(e._id), e]));
}
