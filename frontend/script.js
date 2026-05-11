const API_URL = window.location.protocol === 'file:' ? 'http://localhost:3000' : window.location.origin;
const TOKEN_KEY = 'jwt-token';

const loginForm = document.getElementById('login-form');
const loginMessage = document.getElementById('login-message');
const logoutButton = document.getElementById('logout-button');

if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const loginButton = loginForm.querySelector('button[type="submit"]');

        setMessage(loginMessage, '');
        loginButton.disabled = true;
        loginButton.textContent = 'Entrando...';

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });

            const data = await readJson(response);

            if (response.ok && data.auth && data.token) {
                localStorage.setItem(TOKEN_KEY, data.token);
                window.location.href = '/grupo';
                return;
            }

            setMessage(loginMessage, data.message || 'Login falhou.');
        } catch (error) {
            console.error('Erro no login:', error);
            setMessage(loginMessage, 'Erro ao conectar ao servidor.');
        } finally {
            loginButton.disabled = false;
            loginButton.textContent = 'Entrar';
        }
    });
}

if (logoutButton) {
    validarAcessoAoGrupo();

    logoutButton.addEventListener('click', () => {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/';
    });
}

async function validarAcessoAoGrupo() {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
        window.location.href = '/';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/painel-secreto`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        if (!response.ok) {
            localStorage.removeItem(TOKEN_KEY);
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Erro ao validar token:', error);
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/';
    }
}

async function readJson(response) {
    const text = await response.text();

    try {
        return text ? JSON.parse(text) : {};
    } catch (error) {
        console.error('Resposta invalida do servidor:', error);
        return {};
    }
}

function setMessage(element, text) {
    if (element) {
        element.textContent = text;
    }
}
