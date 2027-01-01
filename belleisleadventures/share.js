const box = document.querySelector(".share");
const native = box.querySelector('[data-share="native"]');
const copy = box.querySelector('[data-share="copy"]');
native.hidden = !navigator.share;
native.onclick = () => navigator.share({ title: box.dataset.title, url: box.dataset.url }).catch(() => {});
copy.onclick = () => navigator.clipboard.writeText(box.dataset.url).then(() => (copy.textContent = "Link copied"));

// Instagram and similar apps take photos from the phone's share menu, not a web link
const photosButton = box.querySelector('[data-share="photos"]');
const images = [...document.querySelectorAll(".gallery img")];
if (photosButton && navigator.canShare && images.length) {
  Promise.all(images.map(async (img, i) => {
    const res = await fetch(img.src);
    if (!res.ok) throw new Error(res.status);
    return new File([await res.blob()], `photo-${i + 1}.jpg`, { type: "image/jpeg" });
  })).then((files) => {
    if (!navigator.canShare({ files })) return;
    photosButton.hidden = false;
    photosButton.onclick = () => {
      // Instagram ignores text sent with photos, so put a caption on the clipboard
      navigator.clipboard.writeText(`${box.dataset.title} ${box.dataset.url}`).catch(() => {});
      navigator.share({ files }).catch(() => {});
    };
  }).catch(() => {});
}
