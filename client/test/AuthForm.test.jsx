import { beforeEach, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AuthForm from '../src/AuthForm';
import { SessionContext } from '../src/session';
import { api } from '../src/api';
vi.mock('../src/api', () => ({ api: vi.fn() }));
const signin = vi.fn();
function mount(signup = false, user = null) {
  render(<SessionContext.Provider value={{signin, user}}><MemoryRouter><Routes>
    <Route path="/" element={<AuthForm signup={signup}/>} />
    <Route path="/projects" element={<p>Projects destination</p>}/>
    <Route path="/signin" element={<p>Sign in destination</p>}/>
  </Routes></MemoryRouter></SessionContext.Provider>);
}
async function fill() {
  const u = userEvent.setup();
  await u.type(screen.getByLabelText('Email'), 'dylan@example.test');
  await u.type(screen.getByLabelText('Password'), 'ExamplePassword123!');
  return u;
}
beforeEach(() => vi.resetAllMocks());
test('sign in provides labelled email/password and a create-account link', () => {
  mount(); expect(screen.getByLabelText('Email')).toHaveAttribute('type','email');
  expect(screen.getByLabelText('Password')).toHaveAttribute('type','password');
  expect(screen.getByRole('link',{name:'Create an account'})).toHaveAttribute('href','/signup');
});
test('successful sign in sends values and navigates to projects', async () => {
  signin.mockResolvedValue(); mount(); const u = await fill();
  await u.click(screen.getByRole('button',{name:'Sign in'}));
  expect(signin).toHaveBeenCalledWith({email:'dylan@example.test',password:'ExamplePassword123!'});
  expect(await screen.findByText('Projects destination')).toBeVisible();
});
test('failed sign in displays the server error and allows retry', async () => {
  signin.mockRejectedValue(new Error('Invalid email or password.')); mount(); const u = await fill();
  await u.click(screen.getByRole('button',{name:'Sign in'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  expect(screen.getByRole('button',{name:'Sign in'})).toBeEnabled();
});
test('pending sign in disables duplicate submission', async () => {
  signin.mockReturnValue(new Promise(() => {})); mount(); const u = await fill();
  await u.click(screen.getByRole('button',{name:'Sign in'}));
  expect(screen.getByRole('button',{name:'Please wait…'})).toBeDisabled();
});
test('signup submits full name and redirects to sign in', async () => {
  api.mockResolvedValue({}); mount(true); const u = await fill();
  await u.type(screen.getByLabelText('Full name'),'Dylan Test');
  await u.click(screen.getByRole('button',{name:'Sign up'}));
  expect(api).toHaveBeenCalledWith('/auth/signup',{method:'POST',body:{name:'Dylan Test',email:'dylan@example.test',password:'ExamplePassword123!'}});
  expect(await screen.findByText('Sign in destination')).toBeVisible();
});
test('signup rejects whitespace-only name without a request', async () => {
  mount(true); const u = await fill(); await u.type(screen.getByLabelText('Full name'),'   ');
  await u.click(screen.getByRole('button',{name:'Sign up'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Enter your name.'); expect(api).not.toHaveBeenCalled();
});
test('signup rejects a password over the bcrypt byte limit', async () => {
  mount(true); const u = await fill(); await u.type(screen.getByLabelText('Full name'),'Test');
  await u.clear(screen.getByLabelText('Password')); await u.type(screen.getByLabelText('Password'),'é'.repeat(37));
  await u.click(screen.getByRole('button',{name:'Sign up'}));
  expect(screen.getByRole('alert')).toHaveTextContent('at most 72 UTF-8 bytes'); expect(api).not.toHaveBeenCalled();
});
test('existing session redirects away from authentication form', () => {
  mount(false,{id:'123'}); expect(screen.getByText('Projects destination')).toBeVisible();
});
