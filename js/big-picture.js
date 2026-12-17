import { isEscapeKey } from './util.js';

const COMMENTS_PER_PORTION = 5;
const AVATAR_WIDTH = 35;
const AVATAR_HEIGHT = 35;

const bigPictureElement = document.querySelector('.big-picture');
const bodyElement = document.body;
const bigPictureImageElement = bigPictureElement.querySelector('.big-picture__img img');
const likesCountElement = bigPictureElement.querySelector('.likes-count');
const captionElement = bigPictureElement.querySelector('.social__caption');
const closePictureButtonElement = bigPictureElement.querySelector('.big-picture__cancel');
const commentsListElement = bigPictureElement.querySelector('.social__comments');
const commentCountElement = bigPictureElement.querySelector('.social__comment-count');
const shownCommentsCountElement = commentCountElement.querySelector('.social__comment-shown-count');
const totalCommentsCountElement = commentCountElement.querySelector('.social__comment-total-count');
const commentsLoaderElement = bigPictureElement.querySelector('.comments-loader');

let comments = [];
let commentsShown = 0;

const createCommentElement = ({ avatar, name, message }) => {
  const commentElement = document.createElement('li');
  commentElement.classList.add('social__comment');

  const avatarElement = document.createElement('img');
  avatarElement.classList.add('social__picture');
  avatarElement.src = avatar;
  avatarElement.alt = name;
  avatarElement.width = AVATAR_WIDTH;
  avatarElement.height = AVATAR_HEIGHT;

  const textElement = document.createElement('p');
  textElement.classList.add('social__text');
  textElement.textContent = message;

  commentElement.append(avatarElement, textElement);
  return commentElement;
};

const updateCommentCount = () => {
  shownCommentsCountElement.textContent = commentsShown;
  totalCommentsCountElement.textContent = comments.length;
};

const renderComments = () => {
  const currentComments = comments.slice(commentsShown, commentsShown + COMMENTS_PER_PORTION);
  commentsShown += currentComments.length;

  const fragment = document.createDocumentFragment();
  currentComments.forEach((commentItem) => {
    fragment.append(createCommentElement(commentItem));
  });

  commentsListElement.append(fragment);
  updateCommentCount();

  if (commentsShown >= comments.length) {
    commentsLoaderElement.classList.add('hidden');
  } else {
    commentsLoaderElement.classList.remove('hidden');
  }
};

const onCommentsLoaderClick = () => {
  renderComments();
};

const hideBigPicture = () => {
  bigPictureElement.classList.add('hidden');
  bodyElement.classList.remove('modal-open');
};

const closeBigPicture = () => {
  hideBigPicture();
  document.removeEventListener('keydown', onDocumentKeydown);
};

function onDocumentKeydown(evt) {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
}

const onClosePictureButtonClick = () => {
  closeBigPicture();
};

const openBigPicture = ({ url, description, likes, comments: pictureComments }) => {
  bigPictureElement.classList.remove('hidden');
  bodyElement.classList.add('modal-open');

  bigPictureImageElement.src = url;
  bigPictureImageElement.alt = description;
  likesCountElement.textContent = likes;
  captionElement.textContent = description;

  commentsListElement.textContent = '';
  comments = pictureComments;
  commentsShown = 0;

  renderComments();

  document.addEventListener('keydown', onDocumentKeydown);
};

closePictureButtonElement.addEventListener('click', onClosePictureButtonClick);
commentsLoaderElement.addEventListener('click', onCommentsLoaderClick);

export { openBigPicture };
