const aboutSection = document.querySelector(".finance-about");
if (aboutSection && "IntersectionObserver" in window) {
  const aboutObserver = new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    aboutSection.classList.add("about-entered");
  }, { threshold: 0.16 });
  aboutObserver.observe(aboutSection);
}
