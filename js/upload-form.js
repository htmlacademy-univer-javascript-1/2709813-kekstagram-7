import { initScale, resetScale } from './scale.js';
import { initEffects, resetEffects } from './effects.js';
import { sendData } from './api.js';
import { showSuccessMessage, showErrorMessage } from './messages.js';

const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_REGEX = /^#[a-zа-яё0-9]{1,19}$/i;
const FILE_TYPES = ['image/jpeg', 'image/png'];
const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';

const bodyElement = document.querySelector('body');
const uploadFormElement = document.querySelector('.img-upload__form');
const fileInputElement = uploadFormElement.querySelector('.img-upload__input');
const overlayElement = uploadFormElement.querySelector('.img-upload__overlay');
const cancelButtonElement = uploadFormElement.querySelector('.img-upload__cancel');
const submitButtonElement = uploadFormElement.querySelector('.img-upload__submit');
const hashtagsInputElement = uploadFormElement.querySelector('.text__hashtags');
const descriptionInputElement = uploadFormElement.querySelector('.text__description');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');

const pristine = new Pristine(uploadFormElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
  errorTextClass: 'img-upload__field-wrapper--error',
});

let hashtagErrorMessage = '';
let previewObjectUrl = null;

const parseHashtags = (value) => value
  .trim()
  .split(/\s+/)
  .filter(Boolean);

const validateHashtags = (value) => {
  const tags = parseHashtags(value);

  if (tags.length === 0) {
    return true;
  }

  if (tags.length > MAX_HASHTAGS) {
    hashtagErrorMessage = `Нельзя указать больше ${MAX_HASHTAGS} хэш-тегов`;
    return false;
  }

  const seenTags = new Set();

  for (const tag of tags) {
    if (!HASHTAG_REGEX.test(tag)) {
      hashtagErrorMessage = 'Неверный формат хэш-тега';
      return false;
    }

    const normalizedTag = tag.toLowerCase();
    if (seenTags.has(normalizedTag)) {
      hashtagErrorMessage = 'Хэш-теги не должны повторяться';
      return false;
    }

    seenTags.add(normalizedTag);
  }

  return true;
};

const getHashtagErrorMessage = () => hashtagErrorMessage;

const validateDescription = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(
  hashtagsInputElement,
  validateHashtags,
  getHashtagErrorMessage,
  2,
  false
);

pristine.addValidator(
  descriptionInputElement,
  validateDescription,
  `Длина комментария не может составлять больше ${MAX_COMMENT_LENGTH} символов`
);

const toggleSubmitButton = (isDisabled) => {
  submitButtonElement.disabled = isDisabled;
};

const revokePreviewUrl = () => {
  if (previewObjectUrl) {
    URL.revokeObjectURL(previewObjectUrl);
    previewObjectUrl = null;
  }
};

const resetFormState = () => {
  uploadFormElement.reset();
  fileInputElement.value = '';
  revokePreviewUrl();
  previewImageElement.src = DEFAULT_PREVIEW_SRC;
  resetScale();
  resetEffects();
  pristine.reset();
};

const onDocumentKeydown = (evt) => {
  if (evt.key === 'Escape') {
    if (document.querySelector('.error')) {
      return;
    }
    evt.preventDefault();
    closeUploadForm();
  }
};

const onTextFieldKeydown = (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
};

const onFileInputChange = () => {
  const file = fileInputElement.files && fileInputElement.files[0];
  if (!file) {
    return;
  }

  if (!FILE_TYPES.includes(file.type)) {
    fileInputElement.value = '';
    return;
  }

  revokePreviewUrl();
  previewObjectUrl = URL.createObjectURL(file);
  previewImageElement.src = previewObjectUrl;
  openUploadForm();
};

const onCancelButtonClick = () => {
  closeUploadForm();
};

const onFormSubmit = async (evt) => {
  evt.preventDefault();

  const isValid = pristine.validate();
  if (!isValid) {
    return;
  }

  toggleSubmitButton(true);

  try {
    await sendData(new FormData(uploadFormElement));
    closeUploadForm();
    showSuccessMessage();
  } catch (err) {
    showErrorMessage();
  } finally {
    toggleSubmitButton(false);
  }
};

function openUploadForm() {
  resetScale();
  resetEffects();
  overlayElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
}

function closeUploadForm() {
  overlayElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  document.removeEventListener('keydown', onDocumentKeydown);
  resetFormState();
}

const initUploadForm = () => {
  initScale();
  initEffects();

  fileInputElement.addEventListener('change', onFileInputChange);
  cancelButtonElement.addEventListener('click', onCancelButtonClick);
  hashtagsInputElement.addEventListener('keydown', onTextFieldKeydown);
  descriptionInputElement.addEventListener('keydown', onTextFieldKeydown);
  uploadFormElement.addEventListener('submit', onFormSubmit);
};

export { initUploadForm };
