const gambar = document.querySelector("#lightbox-image");
const imagess = document.querySelectorAll(".Before-After-Grid img");
const lightbox = document.querySelector(".LightBox");
const Close = document.getElementById("Close");

imagess.forEach((lightboxx) => {
  lightboxx.addEventListener("click", () => {
    gambar.src = lightboxx.src;
    lightbox.style.display = "flex";
  });
});

Close.addEventListener("click", function () {
  lightbox.style.display = "none";
});

lightbox.addEventListener('click', () => {
    lightbox.style.display = "none";

});
