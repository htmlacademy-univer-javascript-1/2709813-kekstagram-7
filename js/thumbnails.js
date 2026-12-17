import { openBigPicture } from './big-picture.js';

const picturesContainerElement = document.querySelector('.pictures');
const pictureTemplateElement = document.querySelector('#picture')
  .content
  .querySelector('.picture');

const createThumbnailElement = (picture) => {
  const { url, description, likes, comments } = picture;
  const pictureElement = pictureTemplateElement.cloneNode(true);

  const pictureImageElement = pictureElement.querySelector('.picture__img');
  pictureImageElement.src = url;
  pictureImageElement.alt = description;

  pictureElement.querySelector('.picture__likes').textContent = likes;
  pictureElement.querySelector('.picture__comments').textContent = comments.length;

  const onPictureElementClick = (evt) => {
    evt.preventDefault();
    openBigPicture(picture);
  };

  pictureElement.addEventListener('click', onPictureElementClick);

  return pictureElement;
};

const renderThumbnails = (pictures) => {
  const fragment = document.createDocumentFragment();

  pictures.forEach((picture) => {
    fragment.append(createThumbnailElement(picture));
  });

  picturesContainerElement.append(fragment);
};

export { renderThumbnails };
