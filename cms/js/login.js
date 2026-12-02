const API = 'api.php';
const LOGIN_TOKEN_KEY = 'lcgg_tok';

const loginButton = document.getElementById('lbtn');
const loginError = document.getElementById('lerr');
const loader = document.getElementById('ld');

function hideLoader() {
  loader.classList.add('out');
  window.setTimeout(() => {
    loader.style.display = 'none';
  }, 350);
}

async function request(method, path, body) {
  let token = '';
  try {
    token = localStorage.getItem(LOGIN_TOKEN_KEY) || '';
  } catch (error) {
    // The login request itself can proceed without a previous token.
  }

  const options = { method, headers: { 'X-Auth-Token': token } };
  if (body) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API}/${path}`, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || `Request failed (${response.status})`);
  }
  return result;
}

function clearToken() {
  try {
    localStorage.removeItem(LOGIN_TOKEN_KEY);
  } catch (error) {
    // Sign-in still works for this page if browser storage is unavailable.
  }
}

async function checkExistingSession() {
  let token = '';
  try {
    token = localStorage.getItem(LOGIN_TOKEN_KEY) || '';
  } catch (error) {
    // Continue to the sign-in form when browser storage is unavailable.
  }

  if (token) {
    try {
      await request('GET', 'me');
      window.location.replace('admin.html');
      return;
    } catch (error) {
      clearToken();
    }
  }

  document.getElementById('login').classList.remove('h');
  hideLoader();
  document.getElementById('lu').focus();
}

async function signIn() {
  const username = document.getElementById('lu').value.trim();
  const password = document.getElementById('lp').value;
  loginError.classList.remove('s');

  if (!username || !password) {
    loginError.textContent = 'Please enter your username and password.';
    loginError.classList.add('s');
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = 'Signing in…';

  try {
    const result = await request('POST', 'login', { username, password });
    localStorage.setItem(LOGIN_TOKEN_KEY, result.token);
    window.location.replace('admin.html');
  } catch (error) {
    loginError.textContent = error.message || 'Sign-in failed.';
    loginError.classList.add('s');
  } finally {
    loginButton.disabled = false;
    loginButton.textContent = 'Sign In';
  }
}

loginButton.addEventListener('click', signIn);
document.getElementById('lp').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') signIn();
});
document.getElementById('lu').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') document.getElementById('lp').focus();
});

checkExistingSession();
