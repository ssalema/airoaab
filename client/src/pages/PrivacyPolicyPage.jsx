import { Link } from 'react-router';
import { PageMain } from '../components/layout/PageMain.jsx';
import '../styles/pages/privacy-policy.css';

export default function PrivacyPolicyPage() {
  return (
    <PageMain name="privacy-policy">
      <section className="privacy-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-4 fw-bold animate__animated animate__fadeInDown">Privacy Policy</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Your privacy is important to us.</p>
        </div>
      </section>
      <section className="privacy-content-section">
        <div className="container">
          <div className="card">
            <p className="mb-4">
              <em>Last updated: November 1, 2025</em>
            </p>
            <h2>Introduction</h2>
            <p>Airoaab Technologies ("us", "we", or "our") operates the <Link to="/">Airoaab Technologies</Link> website (the "Service"). This page informs you of our policies regarding the collection, use, and disclosure of personal data when you use our Service and the choices you have associated with that data.</p>
            <p>We use your data to provide and improve the Service. By using the Service, you agree to the collection and use of information in accordance with this policy.</p>
            <h3>Information We Collect</h3>
            <p>We collect several different types of information for various purposes to provide and improve our Service to you.</p>
            <h4>Types of Data Collected:</h4>
            <ul>
              <li><strong>Personal Data:</strong> While using our Service, we may ask you to provide us with certain personally identifiable information that can be used to contact or identify you ("Personal Data"). Personally identifiable information may include, but is not limited to: <ul><li>Email address</li><li>First name and last name</li><li>Phone number</li><li>Address, State, Province, ZIP/Postal code, City</li><li>Cookies and Usage Data</li></ul></li>
              <li><strong>Usage Data:</strong> We may also collect information how the Service is accessed and used ("Usage Data"). This Usage Data may include information such as your computer's Internet Protocol address (e.g. IP address), browser type, browser version, the pages of our Service that you visit, the time and date of your visit, the time spent on those pages, unique device identifiers and other diagnostic data.</li>
              <li><strong>Tracking & Cookies Data:</strong> We use cookies and similar tracking technologies to track the activity on our Service and hold certain information. Cookies are files with small amount of data which may include an anonymous unique identifier. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our Service.</li>
            </ul>
            <h3>How We Use Your Information</h3>
            <p>Airoaab Technologies uses the collected data for various purposes:</p>
            <ul>
              <li>To provide and maintain the Service</li>
              <li>To notify you about changes to our Service</li>
              <li>To allow you to participate in interactive features of our Service when you choose to do so</li>
              <li>To provide customer care and support</li>
              <li>To provide analysis or valuable information so that we can improve the Service</li>
              <li>To monitor the usage of the Service</li>
              <li>To detect, prevent and address technical issues</li>
              <li>To provide you with news, special offers and general information about other goods, services and events which we offer that are similar to those that you have already purchased or enquired about unless you have opted not to receive such information</li>
            </ul>
            <h3>How We Share Your Information</h3>
            <p>We may share your Personal Data in the following situations:</p>
            <ul>
              <li><strong>With Service Providers:</strong> We may share your personal information with service providers to monitor and analyze the use of our Service, to contact you.</li>
              <li><strong>For Business Transfers:</strong> We may share or transfer your personal information in connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business to another company.</li>
              <li><strong>With Affiliates:</strong> We may share your information with our affiliates, in which case we will require those affiliates to honor this Privacy Policy.</li>
              <li><strong>With Business Partners:</strong> We may share your information with our business partners to offer you certain products, services or promotions.</li>
              <li><strong>With Your Consent:</strong> We may disclose your personal information for any other purpose with your consent.</li>
            </ul>
            <h3>Data Security</h3>
            <p>The security of your data is important to us, but remember that no method of transmission over the Internet, or method of electronic storage is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.</p>
            <h3>Your Data Protection Rights</h3>
            <p>Depending on your location, you may have the following data protection rights:</p>
            <ul>
              <li>The right to access, update or delete the information we have on you.</li>
              <li>The right to rectify your information.</li>
              <li>The right to object.</li>
              <li>The right of restriction.</li>
              <li>The right to data portability.</li>
              <li>The right to withdraw consent.</li>
            </ul>
            <p>To exercise any of these rights, please contact us using the details below.</p>
            <h3>Cookies and Tracking Technologies</h3>
            <p>We use cookies and similar tracking technologies to track the activity on our Service and hold certain information.</p>
            <p>You can manage your cookie preferences through your browser settings. However, disabling cookies may affect the functionality of our Service.</p>
            <h3>Changes to This Privacy Policy</h3>
            <p>We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.</p>
            <p>We will let you know via email and/or a prominent notice on our Service, prior to the change becoming effective and update the "last updated" date at the top of this Privacy Policy.</p>
            <p>You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.</p>
            <h3>Contact Us</h3>
            <p>If you have any questions about this Privacy Policy, please contact us:</p>
            <ul>
              <li>By email: <a href="mailto:info.airoaab@gmail.com">info.airoaab@gmail.com</a></li>
              <li>By visiting this page on our website: <Link to="/contact">Contact Us</Link></li>
              <li>By phone number: +91 98201 22088</li>
            </ul>
          </div>
        </div>
      </section>
    </PageMain>
  );
}
