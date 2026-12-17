import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/warranty.css';

/** Text of BlueAab-Warranty.docx, word for word. The list in section 5 continues the numbers of section 4, as in the document. */
export default function WarrantyPage() {
  return (
    <PageMain name="warranty">
      <section className="warranty-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">BlueAab Product Warranty</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Warranty Terms & Conditions</p>
        </div>
      </section>
      <section className="warranty-content-section">
        <div className="container">
          <div className="card">
            <img src="/img/blueaab-logo.png" width="558" height="208" className="warranty-logo" alt="BlueAab: Pure Water. Healthy Life. RO Purifiers and UV Purifiers" />
            <h2>PRODUCT WARRANTY – TERMS & CONDITIONS</h2>
            <ul className="warranty-contact">
              <li><strong>Website:</strong> <a href="https://www.airoaab.com">www.airoaab.com</a></li>
              <li><strong>Email:</strong> <a href="mailto:blueaabcustomercare@gmail.com">blueaabcustomercare@gmail.com</a></li>
              <li><strong>Customer Support:</strong> <a href="tel:+919820133088">+91 98201 33088</a></li>
              <li><strong>Registered/Business Address:</strong> A/302-Kohinoor Apartment, Station Road, Jogeshwari West, Mumbai, Maharashtra – 400102.</li>
            </ul>
            <h3>1. General Warranty Policy</h3>
            <p>Airoaab Technologies (hereinafter referred to as "Airoaab") is committed to providing quality products and reliable after-sales support to its customers.</p>
            <p>All products sold, supplied, assembled, marketed or distributed by Airoaab are covered by the applicable manufacturer's or seller's warranty, subject to the specific warranty period and conditions mentioned on the product warranty card, User Manual, invoice, product documentation or applicable written warranty declaration on web page.</p>
            <p>The warranty covers manufacturing defects and defects in materials or workmanship arising under normal usage during the applicable warranty period.</p>
            <h3>2. Commencement and Validity of Warranty</h3>
            <ol>
              <li>The warranty period shall commence from the date of purchase mentioned on the original purchase invoice, unless the product-specific warranty document specifies otherwise.</li>
              <li>The customer must retain the original purchase invoice as proof of purchase.</li>
              <li>Customers are encouraged to register their products through the Warranty Registration section at <a href="https://www.airoaab.com">www.airoaab.com</a>.</li>
              <li>Warranty registration is intended to facilitate customer support and record-keeping. It does not replace the original invoice or any applicable statutory consumer rights.</li>
              <li>Warranty coverage shall be subject to verification of the product model, serial number, purchase date and invoice.</li>
              <li>Warranty is applicable only for products purchased through Airoaab or its authorised dealers/distributors, where applicable.</li>
            </ol>
            <h3>3. Scope of Warranty Coverage</h3>
            <p>During the applicable warranty period, Airoaab or the respective authorised manufacturer/service provider shall, as applicable:</p>
            <ol>
              <li>Inspect and diagnose reported product defects.</li>
              <li>Repair defective components or replace defective parts, subject to warranty eligibility.</li>
              <li>Use genuine or technically equivalent approved replacement components.</li>
              <li>Provide technical assistance through authorised service personnel.</li>
              <li>Determine whether the reported defect is covered under the applicable warranty.</li>
            </ol>
            <p>The decision regarding repair or replacement shall be based on the nature of the defect, technical assessment and applicable product warranty policy.</p>
            <h3>4. Warranty Inclusions</h3>
            <p>The warranty shall cover the following:</p>
            <ol>
              <li>Warranty on the main unit and electrical components.</li>
              <li>Labour charges with in the warranty period.</li>
            </ol>
            <h3>5. Warranty Exclusions</h3>
            <p>The warranty shall not cover the following, except where the defect is otherwise required to be covered by applicable law:</p>
            <ol start={3}>
              <li>Physical damage, accidental damage, breakage, dents or damage caused by mishandling.</li>
              <li>Damage resulting from improper/unauthorised installation, beyond recommended inlet water pressure, TDS limits or water quality, incorrect electrical connections, voltage fluctuations, inadequate earthing or an unsuitable power supply.</li>
              <li>Damage caused by negligence, misuse, abuse or operation contrary to the product user manual.</li>
              <li>Damage caused by fire, flooding, lightning, natural calamities or other external causes.</li>
              <li>Normal wear and tear arising from regular use.</li>
              <li>Consumable items such as RO membranes, sediment filters, carbon filters, pre-filters, post-filters, UV lamps and other consumables are not covered under this warranty, they need to be replaced at regular intervals and components requiring periodic replacement.</li>
              <li>Damage resulting from unauthorised repairs, modifications, alterations or use of non-approved spare parts.</li>
              <li>Damage caused by improper maintenance, failure to clean or service the product as recommended, or use of unsuitable chemicals or cleaning agents.</li>
              <li>Corrosion, rusting, scaling or mineral deposits resulting from environmental conditions, water quality or inadequate maintenance.</li>
              <li>Damage caused by rodents, insects, pests or other external agents.</li>
              <li>Cosmetic deterioration, scratches, fading, discolouration or deterioration that does not affect the product's essential functioning.</li>
              <li>Problems arising from external plumbing, drainage, water supply, electrical wiring or other connected equipment not forming part of the supplied product.</li>
              <li>The warranty extended herein is in lieu of all implied conditions and warranties under the law and is confined to the repairs or replacement of defective parts and does not cover any personal injury, consequential or resulting liability, damage or loss arising from such defects or for utilization of goods not in accordance with the User's Manual. Furthermore, the warranty, in no case, shall extend to payment of any monetary consideration whatsoever, or the replacement or return of the product as a whole.</li>
              <li>Decisions by Airoaab on all questions pertaining to complaints as a result of defects either in workmanship or materials shall be conclusive.</li>
            </ol>
            <h3>6. Warranty Claim Procedure</h3>
            <p>To request warranty service, the customer should:</p>
            <ol>
              <li>Contact Airoaab Technologies through the official email address, customer support number, by scanning QR available on Product & User Manual.</li>
              <li>Provide the details asked.</li>
              <li>Submit a copy of the original purchase invoice.</li>
              <li>Provide the warranty registration number, Customer ID if registered.</li>
              <li>Describe the problem and provide photographs or videos, wherever necessary.</li>
              <li>Make the product available for inspection by authorised service personnel.</li>
            </ol>
            <p>Upon receipt of the complaint, the service team shall assess the issue and determine the applicable warranty coverage.</p>
            <h3>7. Inspection, Repair and Replacement</h3>
            <ol>
              <li>All warranty claims shall be subject to technical inspection.</li>
              <li>If a manufacturing or component defect covered by warranty is established, the defective part shall be repaired or replaced in accordance with the applicable warranty terms.</li>
              <li>Replacement parts may be new or manufacturer-approved equivalent parts.</li>
              <li>Any replaced component shall become the property of the applicable manufacturer or warranty service provider, where permitted.</li>
              <li>If a product cannot reasonably be repaired, an appropriate replacement or other remedy shall be considered in accordance with the applicable warranty and law.</li>
              <li>Repair or replacement shall not automatically extend the original warranty period unless specifically stated in writing or required by applicable law.</li>
            </ol>
            <h3>8. Service Visits and Transportation</h3>
            <ol>
              <li>On-site service availability shall depend on the product category, installation location and applicable service policy.</li>
              <li>Transportation, handling, dismantling, reinstallation and site-visit charges, if any, shall be communicated to the customer wherever applicable.</li>
              <li>Where such charges are payable by the customer, they shall be disclosed before the service is undertaken.</li>
              <li>Products requiring workshop inspection may need to be transported to an authorised service centre.</li>
            </ol>
            <h3>9. Customer Responsibilities</h3>
            <p>Customers are requested to:</p>
            <ol>
              <li>Read and follow the product user manual and installation instructions.</li>
              <li>Ensure proper electrical supply, earthing, water connections and ventilation, as applicable.</li>
              <li>Use the product only for its intended purpose.</li>
              <li>Carry out recommended routine maintenance.</li>
              <li>Retain the original purchase invoice and warranty documents.</li>
              <li>Report any abnormal operation or malfunction promptly.</li>
              <li>Avoid unauthorised repairs or modifications.</li>
            </ol>
            <h3>10. Warranty Registration</h3>
            <ol>
              <li>Customers may register their products through the online Warranty Registration facility at <a href="https://www.airoaab.com">www.airoaab.com</a>.</li>
              <li>Accurate customer details, product information, serial number and purchase invoice should be submitted.</li>
              <li>A registration acknowledgement or reference number may be generated upon successful submission.</li>
              <li>Registration submission does not constitute automatic approval of a warranty claim.</li>
              <li>Airoaab may contact customers to verify purchase and product information.</li>
              <li>Failure to register online shall not, by itself, invalidate an otherwise valid warranty or statutory consumer rights where proof of purchase and applicable warranty conditions are available.</li>
            </ol>
            <h3>11. Third-Party and Branded Products</h3>
            <p>For products manufactured by third-party brands and supplied or distributed by Airoaab, the manufacturer's warranty policy shall apply wherever the warranty is issued by that manufacturer.</p>
            <p>Airoaab may assist customers in coordinating warranty claims with the respective manufacturer or authorised service centre.</p>
            <p>The identity of the warranty provider shall be as stated on the invoice, warranty card or product documentation. Nothing in these terms shall exclude or restrict any liability imposed on Airoaab by applicable law.</p>
            <h3>12. Limitation and Statutory Rights</h3>
            <p>This limited warranty describes the additional warranty support offered for the product.</p>
            <p>Nothing contained in these terms shall exclude, restrict or waive any consumer rights, statutory remedies or liabilities that cannot legally be excluded or restricted under applicable Indian law, including the Consumer Protection Act, 2019. SUBJECT TO MUMBAI JURISDICTION ONLY.</p>
            <h3>13. Privacy and Customer Information</h3>
            <p>Customer information collected through the Warranty Registration facility shall be used for:</p>
            <ul>
              <li>Product warranty registration and verification.</li>
              <li>Customer support and service requests.</li>
              <li>Warranty-related communication and notifications.</li>
              <li>Maintaining warranty and service records.</li>
              <li>Compliance with applicable legal requirements.</li>
            </ul>
            <p>Customer information shall be handled in accordance with the applicable <Link to="/privacy-policy">Privacy Policy</Link> and data protection laws.</p>
            <h3>14. Amendments and Updates</h3>
            <p>Airoaab Technologies reserves the right to update these general terms and conditions from time to time.</p>
            <p>Any such update shall not retrospectively reduce or remove warranty coverage already granted to a customer under a valid warranty document, except as permitted by applicable law.</p>
            <p>The product-specific warranty declaration applicable at the time of purchase shall govern the warranty coverage for that product, subject to applicable law.</p>
            <h3>15. Customer Support and Grievance Contact</h3>
            <p>For warranty registration, service requests, complaints or clarification regarding warranty coverage, customers may contact:</p>
            <p><strong>AIROAAB TECHNOLOGIES</strong></p>
            <p><strong>Address:</strong> A/302-Kohinoor Apartment, Station Road, Jogeshwari West, Mumbai, Maharashtra – 400102.</p>
            <p><strong>Email:</strong> <a href="mailto:blueaabcustomercare@gmail.com">blueaabcustomercare@gmail.com</a></p>
            <p><strong>Mobile:</strong> <a href="tel:+919820133088">+91 98201 33088</a></p>
            <p><strong>Website:</strong> <a href="https://www.airoaab.com">www.airoaab.com</a></p>
            <p><strong>Our Commitment:</strong> We value your trust and are committed to providing dependable products, transparent warranty support and customer satisfaction.</p>
            <p className="mb-0"><em>Last Updated: December 2026</em></p>
            <div className="d-flex flex-wrap justify-content-center gap-2 mt-5">
              <Link to="/blueaab/product-registration" className="btn btn-primary">Product Registration</Link>
              <Link to="/blueaab" className="btn btn-outline-primary">Back to BlueAab</Link>
            </div>
          </div>
        </div>
      </section>
    </PageMain>
  );
}
