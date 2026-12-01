const API = 'https://dog.ceo/api';

const breed = document.getElementById('breed');
const subBreed = document.getElementById('subBreed');
const count = document.getElementById('count');

const warning = document.getElementById('warning');
const gallery = document.getElementById('gallery');
const result = document.getElementById('result');

async function request(endpoint) {
    const response = await fetch(API + endpoint);
    const data = await response.json();

    if (!response.ok || data.status !== 'success') {
        throw new Error(data.message);
    }

    return data.message;
}

async function loadBreeds() {
    const breeds = await request('/breeds/list/all');

    for (const name in breeds) {
        breed.add(new Option(name, name));
    }
}

let breedRequestId = 0;

breed.addEventListener('change', async () => {
    const requestId = ++breedRequestId;

    hideWarning();

    subBreed.innerHTML = '<option value="">Усі підпороди</option>';
    subBreed.disabled = true;

    if (breed.value === '') {
        return;
    }

    try {
        const names = await request(`/breed/${breed.value}/list`);

        if (requestId !== breedRequestId) {
            return;
        }

        for (const name of names) {
            subBreed.add(new Option(name, name));
        }

        subBreed.disabled = names.length === 0;
    } catch (error) {
        if (requestId === breedRequestId) {
            showWarning(error.message);
        }
    }
});

function showWarning(message) {
    warning.textContent = message;
    warning.classList.remove('d-none');
}

function hideWarning() {
    warning.classList.add('d-none');
}

loadBreeds().catch(error => showWarning(error.message));

function getEndpoint() {
    if (breed.value === '') {
        return '/breeds/image';
    }

    if (subBreed.value === '') {
        return `/breed/${breed.value}/images`;
    }

    return `/breed/${breed.value}/${subBreed.value}/images`;
}

function showImages(images) {
    gallery.innerHTML = '';
    result.innerHTML = '';

    if (typeof images === 'string') {
        images = [images];
    }

    for (const image of images) {
        gallery.innerHTML += `
            <div class="col-md-4">
                <img src="${image}"
                     class="img-fluid rounded w-100"
                     style="height: 300px; object-fit: cover;">
            </div>
        `;
    }
}

document.getElementById('randomBtn').addEventListener('click', async () => {
    hideWarning();

    const n = Number(count.value);

    if (!Number.isInteger(n) || n < 1 || n > 50) {
        showWarning('Введіть ціле число від 1 до 50!');
        return;
    }

    let endpoint = getEndpoint() + '/random';

    if (n > 1) {
        endpoint += '/' + n;
    }

    try {
        const images = await request(endpoint);
        showImages(images);
        const received = Array.isArray(images) ? images.length : 1;

        if (received < n) {
         showWarning(`Сервер повернув ${received} із ${n} фотографій.`);
        }
    } catch (error) {
        showWarning(error.message);
    }
});

document.getElementById('allBtn').addEventListener('click', async () => {
    hideWarning();

    if (breed.value === '') {
        showWarning('Оберіть породу!');
        return;
    }

    try {
        const images = await request(getEndpoint());
        showImages(images);
    } catch (error) {
        showWarning(error.message);
    }
});

function showList(items) {
    gallery.innerHTML = '';
    result.innerHTML = '';

    for (const item of items) {
        result.innerHTML += `
            <div class="border rounded p-2 mb-2">
                ${item}
            </div>
        `;
    }
}

document.getElementById('breedsBtn').addEventListener('click', async () => {
    hideWarning();

    try {
        const breeds = await request('/breeds/list/all');
        showList(Object.keys(breeds));
    } catch (error) {
        showWarning(error.message);
    }
});

document.getElementById('subBreedsBtn').addEventListener('click', async () => {
    hideWarning();

    if (breed.value === '') {
        showWarning('Оберіть породу!');
        return;
    }

    try {
        const names = await request(`/breed/${breed.value}/list`);

        if (names.length === 0) {
            showList(['Ця порода не має підпорід']);
        } else {
            showList(names);
        }
    } catch (error) {
        showWarning(error.message);
    }
});

document.getElementById('multiBtn').addEventListener('click', async () => {
    hideWarning();

    const input = prompt('Введіть породи через кому:', 'hound,terrier');

    if (!input || !input.trim()) {
        return;
    }

    const params = new URLSearchParams();

    for (const name of input.split(',')) {
        if (name.trim()) {
            params.append('breeds', name.trim());
        }
    }

    try {
        const data = await request('/breeds/list/subbreeds?' + params);
        const items = [];

        for (const name in data) {
            items.push(name + ': ' + data[name].join(', '));
        }

        showList(items);
    } catch (error) {
        showWarning(error.message);
    }
});