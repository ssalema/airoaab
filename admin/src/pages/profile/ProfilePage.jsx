import { PageHeader } from '../../components/common/PageHeader';
import { ProfileSettings } from '../settings/ProfileSettings';

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="Profile & security" subtitle="Your username, photo and password." />
      <ProfileSettings />
    </>
  );
}
