const form = document.getElementById('form-inscricao');
const botaoCancelar = document.getElementById('cancelar');

function definirErro(campo, elementoErro, mensagem) {
  if (mensagem) {
    campo.setAttribute('aria-invalid', 'true');
    elementoErro.textContent = mensagem;
    return false;
  }
  campo.removeAttribute('aria-invalid');
  elementoErro.textContent = '';
  return true;
}

function formatarDataDigitacao(event) {
  const campo = event.target;
  const valor = campo.value;
  if (event.inputType === 'deleteContentBackward' || /[^0-9/]/.test(valor)) {
    return;
  }
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length > 4) {
    campo.value = `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
  } else if (digitos.length > 2) {
    campo.value = `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  } else if (digitos.length === 2 && valor.endsWith('/')) {
    campo.value = `${digitos}/`;
  } else {
    campo.value = digitos;
  }
}

function validarDataNascimento(valor) {
  const texto = valor.trim();
  if (!texto) {
    return 'Informe a data de nascimento.';
  }
  const correspondencia = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!correspondencia) {
    return 'Insira uma data de nascimento válida no formato DD/MM/AAAA.';
  }
  const dia = Number(correspondencia[1]);
  const mes = Number(correspondencia[2]);
  const ano = Number(correspondencia[3]);
  const data = new Date(ano, mes - 1, dia);
  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return 'Insira uma data de nascimento que exista.';
  }
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  data.setHours(0, 0, 0, 0);
  if (data > hoje) {
    return 'A data de nascimento não pode ser no futuro.';
  }
  return '';
}

function calcularDigitoCPF(base, pesoInicial) {
  let soma = 0;
  for (let i = 0; i < base.length; i++) {
    soma += Number(base[i]) * (pesoInicial - i);
  }
  const resto = (soma * 10) % 11;
  return resto === 10 ? 0 : resto;
}

function validarCPF(valor) {
  const texto = valor.trim();
  if (!texto) {
    return 'Informe o número do CPF.';
  }
  if (/[^0-9.\-]/.test(texto)) {
    return 'O CPF deve conter apenas números.';
  }
  const digitos = texto.replace(/\D/g, '');
  if (digitos.length !== 11) {
    return 'O CPF deve conter 11 números.';
  }
  if (/^(\d)\1{10}$/.test(digitos)) {
    return 'Insira um CPF válido.';
  }
  const primeiroDigito = calcularDigitoCPF(digitos.slice(0, 9), 10);
  const segundoDigito = calcularDigitoCPF(digitos.slice(0, 10), 11);
  if (
    primeiroDigito !== Number(digitos[9]) ||
    segundoDigito !== Number(digitos[10])
  ) {
    return 'Insira um CPF válido.';
  }
  return '';
}

function validarEmail(valor) {
  const texto = valor.trim();
  if (!texto) {
    return 'Informe o e-mail.';
  }
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!regexEmail.test(texto)) {
    return 'Insira um e-mail válido.';
  }
  return '';
}

function validarTelefone(valor) {
  const texto = valor.trim();
  if (!texto) {
    return 'Informe o número de telefone.';
  }
  if (/[a-zA-ZÀ-ÿ]/.test(texto)) {
    return 'O telefone não pode conter letras.';
  }
  if (/[^0-9\s()\-]/.test(texto)) {
    return 'Insira um número de telefone válido.';
  }
  const digitos = texto.replace(/\D/g, '');
  if (digitos.length !== 10 && digitos.length !== 11) {
    return 'Insira um número de telefone válido (DDD + 10 ou 11 números).';
  }
  return '';
}

const camposValidados = [
  {
    input: document.getElementById('nascimento'),
    erro: document.getElementById('erro-nascimento'),
    validar: validarDataNascimento
  },
  {
    input: document.getElementById('cpf'),
    erro: document.getElementById('erro-cpf'),
    validar: validarCPF
  },
  {
    input: document.getElementById('email'),
    erro: document.getElementById('erro-email'),
    validar: validarEmail
  },
  {
    input: document.getElementById('telefone'),
    erro: document.getElementById('erro-telefone'),
    validar: validarTelefone
  }
];

function validarCampo(item) {
  const mensagem = item.validar(item.input.value);
  return definirErro(item.input, item.erro, mensagem);
}

function limparErros() {
  camposValidados.forEach((item) => {
    definirErro(item.input, item.erro, '');
  });
}

camposValidados[0].input.addEventListener('input', formatarDataDigitacao);

camposValidados.forEach((item) => {
  item.input.addEventListener('blur', () => {
    if (item.input.value.trim() !== '' || item.input.getAttribute('aria-invalid') === 'true') {
      validarCampo(item);
    }
  });

  item.input.addEventListener('input', () => {
    if (item.input.getAttribute('aria-invalid') === 'true') {
      validarCampo(item);
    }
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  let primeiroInvalido = null;

  camposValidados.forEach((item) => {
    const valido = validarCampo(item);
    if (!valido && !primeiroInvalido) {
      primeiroInvalido = item.input;
    }
  });

  if (primeiroInvalido) {
    primeiroInvalido.focus();
    return;
  }

  alert('Inscrição realizada com sucesso!');
  form.reset();
  limparErros();
});

botaoCancelar.addEventListener('click', () => {
  form.reset();
  limparErros();
});
