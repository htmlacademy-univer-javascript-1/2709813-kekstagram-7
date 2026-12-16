const bodyElement = document.body;
const successTemplate = document.querySelector('#success').content.querySelector('.success');
const errorTemplate = document.querySelector('#error').content.querySelector('.error');

const DATA_ERROR_REMOVE_TIMEOUT = 5000;

let activeMessageElement = null;
let closeCallback = null;

const isEscapeKey = (evt) => evt.key === 'Escape';

const onMessageKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeMessage();
  }
};

const onMessageClick = (evt) => {
  const innerSelector = activeMessageElement.classList.contains('success')
    ? '.success__inner'
    : '.error__inner';

  if (!evt.target.closest(innerSelector)) {
    closeMessage();
  }
};

function closeMessage() {
  if (!activeMessageElement) {
    return;
  }

  activeMessageElement.remove();
  activeMessageElement = null;
  document.removeEventListener('keydown', onMessageKeydown);

  if (typeof closeCallback === 'function') {
    const callback = closeCallback;
    closeCallback = null;
    callback();
  }
}

const openMessage = (template, buttonSelector, onClose) => {
  closeMessage();

  const messageElement = template.cloneNode(true);
  const actionButton = messageElement.querySelector(buttonSelector);

  messageElement.style.zIndex = '100';

  activeMessageElement = messageElement;
  closeCallback = onClose || null;

  bodyElement.append(messageElement);
  document.addEventListener('keydown', onMessageKeydown);
  messageElement.addEventListener('click', onMessageClick);

  if (actionButton) {
    actionButton.addEventListener('click', closeMessage);
  }
};

const showSuccessMessage = (onClose) => {
  openMessage(successTemplate, '.success__button', onClose);
};

const showErrorMessage = (onClose) => {
  openMessage(errorTemplate, '.error__button', onClose);
};

const showDataLoadError = (messageText = 'Не удалось загрузить фотографии. Попробуйте обновить страницу позже.') => {
  const alertElement = document.createElement('div');
  alertElement.classList.add('data-error');
  alertElement.style.position = 'fixed';
  alertElement.style.top = '0';
  alertElement.style.left = '0';
  alertElement.style.right = '0';
  alertElement.style.zIndex = '100';
  alertElement.style.padding = '12px 20px';
  alertElement.style.backgroundColor = '#ff4d4d';
  alertElement.style.color = '#ffffff';
  alertElement.style.fontSize = '16px';
  alertElement.style.lineHeight = '1.4';
  alertElement.style.textAlign = 'center';
  alertElement.textContent = messageText;

  bodyElement.append(alertElement);

  window.setTimeout(() => {
    alertElement.remove();
  }, DATA_ERROR_REMOVE_TIMEOUT);
};

export { showSuccessMessage, showErrorMessage, showDataLoadError };
