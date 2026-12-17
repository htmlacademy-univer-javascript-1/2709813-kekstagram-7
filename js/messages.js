import { isEscapeKey } from './util.js';

const DATA_ERROR_REMOVE_TIMEOUT = 5000;
const MESSAGE_Z_INDEX = '100';
const DEFAULT_DATA_ERROR_MESSAGE = 'Не удалось загрузить фотографии. Попробуйте обновить страницу позже.';

const bodyElement = document.body;
const successTemplateElement = document.querySelector('#success').content.querySelector('.success');
const errorTemplateElement = document.querySelector('#error').content.querySelector('.error');

let activeMessageElement = null;
let closeCallback = null;

const hideActiveMessage = () => {
  if (!activeMessageElement) {
    return;
  }

  activeMessageElement.remove();
  activeMessageElement = null;
};

const runCloseCallback = () => {
  if (typeof closeCallback === 'function') {
    const callback = closeCallback;
    closeCallback = null;
    callback();
  }
};

const closeMessage = () => {
  hideActiveMessage();
  document.removeEventListener('keydown', onMessageKeydown);
  runCloseCallback();
};

function onMessageKeydown(evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeMessage();
  }
}

const onMessageClick = (evt) => {
  if (!activeMessageElement) {
    return;
  }

  const innerSelector = activeMessageElement.classList.contains('success')
    ? '.success__inner'
    : '.error__inner';

  if (!evt.target.closest(innerSelector)) {
    closeMessage();
  }
};

const onActionButtonClick = (evt) => {
  evt.stopPropagation();
  closeMessage();
};

const openMessage = (templateElement, buttonSelector, onClose) => {
  closeMessage();

  const messageElement = templateElement.cloneNode(true);
  const actionButtonElement = messageElement.querySelector(buttonSelector);

  messageElement.style.zIndex = MESSAGE_Z_INDEX;

  activeMessageElement = messageElement;
  closeCallback = onClose || null;

  bodyElement.append(messageElement);
  document.addEventListener('keydown', onMessageKeydown);
  messageElement.addEventListener('click', onMessageClick);

  if (actionButtonElement) {
    actionButtonElement.addEventListener('click', onActionButtonClick);
  }
};

const showSuccessMessage = (onClose) => {
  openMessage(successTemplateElement, '.success__button', onClose);
};

const showErrorMessage = (onClose) => {
  openMessage(errorTemplateElement, '.error__button', onClose);
};

const showDataLoadError = (messageText = DEFAULT_DATA_ERROR_MESSAGE) => {
  const alertElement = document.createElement('div');
  alertElement.classList.add('data-error');
  alertElement.style.position = 'fixed';
  alertElement.style.top = '0';
  alertElement.style.left = '0';
  alertElement.style.right = '0';
  alertElement.style.zIndex = MESSAGE_Z_INDEX;
  alertElement.style.padding = '12px 20px';
  alertElement.style.backgroundColor = '#ff4d4d';
  alertElement.style.color = '#ffffff';
  alertElement.style.fontSize = '16px';
  alertElement.style.lineHeight = '1.4';
  alertElement.style.textAlign = 'center';
  alertElement.textContent = messageText;

  bodyElement.append(alertElement);

  setTimeout(() => {
    alertElement.remove();
  }, DATA_ERROR_REMOVE_TIMEOUT);
};

export { showSuccessMessage, showErrorMessage, showDataLoadError };
