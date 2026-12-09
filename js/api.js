const SERVER_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const Route = {
  GET_DATA: '/data',
  SEND_DATA: '/',
};

const Method = {
  GET: 'GET',
  POST: 'POST',
};

const loadData = async () => {
  const response = await fetch(`${SERVER_URL}${Route.GET_DATA}`, {
    method: Method.GET,
  });

  if (!response.ok) {
    throw new Error(`Ошибка загрузки данных: ${response.status}`);
  }

  return response.json();
};

const sendData = async (body) => {
  const response = await fetch(`${SERVER_URL}${Route.SEND_DATA}`, {
    method: Method.POST,
    body,
  });

  if (!response.ok) {
    throw new Error(`Ошибка отправки формы: ${response.status}`);
  }

  return response.json();
};

export { loadData, sendData };
