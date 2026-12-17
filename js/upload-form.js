import { initScale, resetScale } from './scale.js';
import { initEffects, resetEffects } from './effects.js';
import { sendData } from './api.js';
import { showSuccessMessage, showErrorMessage } from './messages.js';
import { isEscapeKey } from './util.js';

const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;
const HASHTAG_PRIORITY = 2;
const FIRST_FILE_INDEX = 0;
const EMPTY_COUNT = 0;
const HASHTAG_REGEX = /^#[a-zа-яё0-9]{1,19}$/i;
const FILE_TYPES = ['image/jpeg', 'image/png'];
const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';
const ERROR_MODAL_SELECTOR = '.error';

const bodyElement = document.body;
const uploadFormElement = document.querySelector('.img-upload__form');
const fileInputElement = uploadFormElement.querySelector('.img-upload__input');
const overlayElement = uploadFormElement.querySelector('.img-upload__overlay');
const cancelButtonElement = uploadFormElement.querySelector('.img-upload__cancel');
const submitButtonElement = uploadFormElement.querySelector('.img-upload__submit');
const hashtagsInputElement = uploadFormElement.querySelector('.text__hashtags');
const descriptionInputElement = uploadFormElement.querySelector('.text__description');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');
const effectPreviewElements = uploadFormElement.querySelectorAll('.effects__preview');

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

  if (tags.length === EMPTY_COUNT) {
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
  HASHTAG_PRIORITY,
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

const updateEffectPreviews = (url) => {
  effectPreviewElements.forEach((previewElement) => {
    previewElement.style.backgroundImage = `url("${url}")`;
  });
};

const resetFormState = () => {
  uploadFormElement.reset();
  fileInputElement.value = '';
  revokePreviewUrl();
  previewImageElement.src = DEFAULT_PREVIEW_SRC;
  updateEffectPreviews(DEFAULT_PREVIEW_SRC);
  resetScale();
  resetEffects();
  pristine.reset();
};

const hideUploadForm = () => {
  overlayElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
  resetFormState();
};

const closeUploadForm = () => {
  hideUploadForm();
  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt)) {
    if (document.querySelector(ERROR_MODAL_SELECTOR)) {
      return;
    }
    evt.preventDefault();
    closeUploadForm();
  }
}

const openUploadForm = () => {
  resetScale();
  resetEffects();
  overlayElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');
  document.addEventListener('keydown', onDocumentKeydown);
};

const onTextFieldKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.stopPropagation();
  }
};

const onFileInputChange = () => {
  const file = fileInputElement.files && fileInputElement.files[FIRST_FILE_INDEX];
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
  updateEffectPreviews(previewObjectUrl);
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
    void err;
    showErrorMessage();
  } finally {
    toggleSubmitButton(false);
  }
};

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
