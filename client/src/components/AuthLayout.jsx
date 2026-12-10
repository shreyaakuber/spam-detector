import { Logo } from "./NavBar.jsx";
import Message from "./Message.jsx";

// The two-column page shared by Login and Register.
export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <section className="auth-intro">
        <Logo />
        <div>
          <h1>Not sure about that text? Check it first.</h1>
          <Message
            className="sms-demo"
            text="Dear customer, your account will be blocked today. Update your KYC immediately at http://sbi-kyc.in"
            keywords={["blocked", "Update", "KYC", "immediately", "http://sbi-kyc.in"]}
          />
          <p>Paste any SMS. You see whether it is spam, how sure the AI is, and which words gave it away.</p>
        </div>
      </section>
      <section className="auth-form">{children}</section>
    </div>
  );
}
