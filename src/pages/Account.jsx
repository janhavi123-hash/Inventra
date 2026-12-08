import { FiUser, FiMail, FiBriefcase, FiShield } from "react-icons/fi";

function Account() {
  return <div className="page">
    <div className="page-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h1>Account</h1><p className="page-subtitle">Your profile and workspace information.</p></div></div>
    <section className="panel account-panel"><div className="account-hero"><div className="account-avatar">J</div><div><h2>Janhavi</h2><p>Store manager</p></div></div>
      <div className="account-details">
        <div className="account-detail"><span className="detail-icon"><FiUser /></span><div><small>Display name</small><strong>Janhavi</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiBriefcase /></span><div><small>Role</small><strong>Store manager</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiMail /></span><div><small>Email</small><strong>Not connected</strong></div></div>
        <div className="account-detail"><span className="detail-icon"><FiShield /></span><div><small>Workspace</small><strong>Inventra Supermarket Inventory</strong></div></div>
      </div>
      <p className="account-note">Account information for your Inventra workspace.</p>
    </section>
  </div>;
}
export default Account;

