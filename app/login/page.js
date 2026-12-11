import Submit from '../Submit';
import Link from 'next/link';
import { login } from '../actions';

export default function Login() {
  return (
    <form action={login} className="card narrow">
      <h1>Log in</h1>
      <label>Email<input name="email" type="email" required /></label>
      <label>Password<input name="password" type="password" required /></label>
      <Submit>Log in</Submit>
      <p>No account? <Link href="/register">Register</Link></p>
    </form>
  );
}
