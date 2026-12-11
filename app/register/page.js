import Submit from '../Submit';
import { register } from '../actions';

export default function Register() {
  return (
    <form action={register} className="card narrow">
      <h1>Create an account</h1>
      <label>I am a
        <select name="role"><option value="tenant">Tenant</option><option value="landlord">Landlord</option><option value="agent">Property agent</option></select>
      </label>
      <label>Full name<input name="name" required maxLength="100" /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Phone<input name="phone" required placeholder="0712345678" /></label>
      <label>Password (8 characters or more)<input name="password" type="password" required minLength="8" /></label>
      <Submit>Register</Submit>
      <p className="muted">Your details are used only to run this service (Data Protection Act, 2019).</p>
    </form>
  );
}
