const main = document.querySelector('#turinys');
const projectId = new URLSearchParams(location.search).get('projektas');
const selectedProject = projects.find(project => project.id === projectId);

if (selectedProject) {
  showProject(selectedProject);
} else {
  showCollection();
}

function showCollection() {
  main.append(document.querySelector('#project-collection').content.cloneNode(true));
  const filters = main.querySelector('.filters');
  const grid = main.querySelector('.all-grid');
  const categories = [...new Set(projects.map(project => project.category))];
  const allCategory = 'Visi';

  for (const category of [allCategory, ...categories]) {
    const filter = document.createElement('button');
    filter.type = 'button';
    filter.textContent = category;
    filter.setAttribute('aria-pressed', String(category === allCategory));
    filter.addEventListener('click', () => {
      for (const button of filters.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button === filter));
      }
      showCards(category === allCategory ? projects : projects.filter(project => project.category === category));
    });
    filters.append(filter);
  }

  showCards(projects);

  function showCards(matches) {
    const cards = matches.map(project => {
      const card = document.querySelector('#project-card').content.firstElementChild.cloneNode(true);
      card.href = 'projektai.html?projektas=' + encodeURIComponent(project.id);
      const image = card.querySelector('img');
      image.src = project.photos[0];
      image.classList.toggle('soft-highlights', Boolean(project.softenHighlights));
      card.querySelector('.eyebrow').textContent = project.category;
      card.querySelector('h3').textContent = project.title;
      return card;
    });
    grid.replaceChildren(...cards);
  }
}

function showProject(project) {
  document.title = project.title + ' — MabuT';
  main.append(document.querySelector('#project-detail').content.cloneNode(true));
  main.querySelector('h1').textContent = project.title;
  main.querySelector('.eyebrow').textContent = project.category;
  const description = main.querySelector('.collection-intro');
  if (project.description) {
    description.textContent = project.description;
    description.hidden = false;
  }

  const grid = main.querySelector('.photo-grid');
  const viewer = document.querySelector('.lightbox');
  const viewerImage = viewer.querySelector('img');
  const counter = viewer.querySelector('.photo-position');
  viewerImage.classList.toggle('soft-highlights', Boolean(project.softenHighlights));
  let current = 0;
  let trigger;

  project.photos.forEach((source, index) => {
    const link = document.createElement('a');
    link.className = 'photo-link';
    link.href = source;
    const image = new Image();
    image.src = source;
    image.alt = project.title + ' — ' + (index + 1) + ' nuotrauka';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.classList.toggle('soft-highlights', Boolean(project.softenHighlights));
    link.append(image);
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      trigger = link;
      showPhoto(index);
      viewer.showModal();
    });
    grid.append(link);
  });

  for (const button of viewer.querySelectorAll('[data-step]')) {
    button.hidden = project.photos.length < 2;
    button.addEventListener('click', () => showPhoto(current + Number(button.dataset.step)));
  }
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  viewer.addEventListener('close', () => trigger?.focus());

  function showPhoto(index) {
    current = (index + project.photos.length) % project.photos.length;
    viewerImage.src = project.photos[current];
    viewerImage.alt = project.title + ' — ' + (current + 1) + ' nuotrauka';
    counter.textContent = (current + 1) + ' / ' + project.photos.length;
  }
}
