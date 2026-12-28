const SUPABASE_URL = 'https://hovtlhwacyxivucbdelz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_rdSdVScPHHUwHba7jyve9w_gqQrTrHs';

const form = document.querySelector('#login-form');
const message = document.querySelector('#message');
const registerForm = document.querySelector('#register-form');
const registerMessage = document.querySelector('#register-message');

const showRegister = document.querySelector('#show-register');
const showLogin = document.querySelector('#show-login');

const loginPanel = document.querySelector('#login-panel');
const registerPanel = document.querySelector('#register-panel');

async function iniciarSupabase() {
  const { createClient } = await import(
    'https://esm.sh/@supabase/supabase-js@2'
  );

  return createClient(SUPABASE_URL, SUPABASE_KEY);
}

showRegister?.addEventListener('click', () => {
  loginPanel.hidden = true;
  registerPanel.hidden = false;
});

showLogin?.addEventListener('click', () => {
  registerPanel.hidden = true;
  loginPanel.hidden = false;
});

registerForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  registerMessage.textContent = 'Realizando cadastro...';

  try {
    const supabase = await iniciarSupabase();

    const nome = document.querySelector('#full-name').value.trim();
    const apelido = document.querySelector('#register-nickname').value.trim();
    const email = document.querySelector('#email').value.trim();
    const senha = document.querySelector('#register-password').value;
    const camisaPreta = Number(document.querySelector('#black-shirt').value);
    const camisaBranca = Number(document.querySelector('#white-shirt').value);
    const torcida = document.querySelector('#support').value;

    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          nome,
          apelido,
          camisa_preta: camisaPreta,
          camisa_branca: camisaBranca,
          torcida
        }
      }
    });

    if (error) throw error;

    registerMessage.textContent =
      'Cadastro enviado! Confira seu e-mail para confirmar a conta, se solicitado. Seu perfil ficará pendente de aprovação.';

    registerForm.reset();

  } catch (error) {
    registerMessage.textContent = 'Erro no cadastro: ' + error.message;
  }
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  message.textContent = 'Verificando acesso...';

  try {
    const apelido = document.querySelector('#nickname').value.trim();
    const senha = document.querySelector('#password').value;

    const resposta = await fetch(
      `${SUPABASE_URL}/functions/v1/login-apelido`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY
        },
        body: JSON.stringify({ apelido, senha })
      }
    );

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.error || 'Não foi possível entrar.');
    }

    const supabase = await iniciarSupabase();

    const { error } = await supabase.auth.setSession({
      access_token: resultado.access_token,
      refresh_token: resultado.refresh_token
    });

    if (error) throw error;

    message.textContent = 'Login realizado com sucesso!';

  } catch (error) {
    message.textContent = error.message;
  }
});

document.querySelectorAll('[data-section]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector('#section-message').textContent =
      `${link.dataset.section}: área ainda em desenvolvimento.`;
  });
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}
