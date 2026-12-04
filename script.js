const $ = id => document.getElementById(id);
let data = [], frames = [], position = 0, comparisons = 0, timer = null;

function readNumbers() {
    let parts = $('numbers').value.split(',');
    let a = parts.map(Number);
    if (parts.some(x => !x.trim()) || a.length > 30 || a.some(x => !Number.isFinite(x)))
        throw Error('Enter 1–30 numbers separated by commas.');
    return a;
}

function draw(a, active = [], done = []) {
    $('chart').innerHTML = '';
    let max = Math.max(1, ...a.map(Math.abs));
    for (let i = 0; i < a.length; i++) {
        let column = document.createElement('div');
        column.className = 'column';
        let number = document.createElement('b');
        number.textContent = a[i];
        let bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.height = (Math.max(3, Math.abs(a[i]) / max * 90)) + '%';
        if (active.includes(i))
            bar.classList.add('active');
        if (done.includes(i))
            bar.classList.add('done');
        column.append(number, bar);
        $('chart').append(column);
    }
}

function save(active, message, done = []) {
    frames.push({ a: data.slice(), active, message, done, comparisons });
}

function compare(i, j) {
    comparisons++;
    save([i, j], 'Compare ' + data[i] + ' and ' + data[j]);
}

function swap(i, j) {
    let temp = data[i];
    data[i] = data[j];
    data[j] = temp;
    save([i, j], 'Swap elements');
}

function bubble() {
    for (let i = 0; i < data.length - 1; i++)
        for (let j = 0; j < data.length - i - 1; j++) {
            compare(j, j + 1);
            if (data[j] > data[j + 1])
                swap(j, j + 1);
        }
}

function selection() {
    for (let i = 0; i < data.length - 1; i++) {
        let min = i;
        for (let j = i + 1; j < data.length; j++) {
            compare(min, j);
            if (data[j] < data[min])
                min = j;
        }
        if (min !== i)
            swap(i, min);
    }
}

function insertion() {
    for (let i = 1; i < data.length; i++) {
        let j = i;
        while (j > 0) {
            compare(j - 1, j);
            if (data[j - 1] <= data[j])
                break;
            swap(j - 1, j);
            j--;
        }
    }
}

function merge(left, right) {
    if (left >= right)
        return;
    let mid = Math.floor((left + right) / 2);
    merge(left, mid);
    merge(mid + 1, right);
    let a = data.slice(left, mid + 1), b = data.slice(mid + 1, right + 1), i = 0, j = 0, k = left;
    while (i < a.length && j < b.length) {
        comparisons++;
        save([left + i, mid + 1 + j], 'Compare ' + a[i] + ' and ' + b[j]);
        if (a[i] <= b[j])
            data[k] = a[i++];
        else
            data[k] = b[j++];
        save([k++], 'Write element');
    }
    while (i < a.length) {
        data[k] = a[i++];
        save([k++], 'Write element');
    }
    while (j < b.length) {
        data[k] = b[j++];
        save([k++], 'Write element');
    }
}

function quick(left, right) {
    if (left >= right)
        return;
    let pivot = data[right], i = left;
    for (let j = left; j < right; j++) {
        compare(j, right);
        if (data[j] <= pivot) {
            if (i !== j)
                swap(i, j);
            i++;
        }
    }
    if (i !== right)
        swap(i, right);
    quick(left, i - 1);
    quick(i + 1, right);
}

function heapify(n, i) {
    let largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n) {
        compare(l, largest);
        if (data[l] > data[largest])
            largest = l;
    }
    if (r < n) {
        compare(r, largest);
        if (data[r] > data[largest])
            largest = r;
    }
    if (largest !== i) {
        swap(i, largest);
        heapify(n, largest);
    }
}

function heap() {
    let n = data.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--)
        heapify(n, i);
    for (let i = n - 1; i > 0; i--) {
        swap(0, i);
        heapify(i, 0);
    }
}

function search(binary) {
    let target = Number($('target').value), found = -1;
    if (!$('target').value.trim() || !Number.isFinite(target))
        throw Error('Enter a target number.');
    if (binary) {
        data.sort((a, b) => a - b);
        save([], 'Array sorted for binary search');
        let low = 0, high = data.length - 1;
        while (low <= high) {
            let mid = Math.floor((low + high) / 2);
            comparisons++;
            save([mid], 'Compare ' + data[mid] + ' with ' + target);
            if (data[mid] === target) {
                found = mid;
                break;
            }
            if (data[mid] < target)
                low = mid + 1;
            else
                high = mid - 1;
        }
    }
    else {
        for (let i = 0; i < data.length; i++) {
            comparisons++;
            save([i], 'Compare ' + data[i] + ' with ' + target);
            if (data[i] === target) {
                found = i;
                break;
            }
        }
    }
    save([], found === -1 ? 'Not found' : 'Found at index ' + found, found === -1 ? [] : [found]);
}

function stop() {
    clearTimeout(timer);
    timer = null;
    $('pause').textContent = 'Resume';
}

function reset() {
    stop();
    frames = [];
    position = 0;
    comparisons = 0;
    $('count').textContent = 0;
    $('steps').textContent = 0;
    $('status').textContent = 'Ready';
    $('heading').textContent = $('algorithm').value;
    $('targetLabel').hidden = !$('algorithm').value.includes('Search');
    try {
        draw(readNumbers());
    }
    catch (e) {
        $('status').textContent = e.message;
    }
}

function prepare() {
    reset();
    try {
        data = readNumbers();
        let name = $('algorithm').value;
        save([], 'Start');
        if (name === 'Bubble Sort')
            bubble();
        else if (name === 'Selection Sort')
            selection();
        else if (name === 'Insertion Sort')
            insertion();
        else if (name === 'Merge Sort')
            merge(0, data.length - 1);
        else if (name === 'Quick Sort')
            quick(0, data.length - 1);
        else if (name === 'Heap Sort')
            heap();
        else
            search(name === 'Binary Search');
        if (!name.includes('Search'))
            save([], 'Sorting complete', data.map((x, i) => i));
        return true;
    }
    catch (e) {
        frames = [];
        $('status').textContent = e.message;
        return false;
    }
}

function next() {
    if (position >= frames.length) {
        stop();
        return false;
    }
    let f = frames[position++];
    draw(f.a, f.active, f.done);
    $('count').textContent = f.comparisons;
    $('steps').textContent = position - 1;
    $('status').textContent = f.message;
    return position < frames.length;
}

function play() {
    if (next()) {
        $('pause').textContent = 'Pause';
        timer = setTimeout(play, 1100 - Number($('speed').value) * 100);
    }
    else
        stop();
}
$('start').onclick = () => {
    if (prepare())
        play();
};
$('pause').onclick = () => {
    if (timer !== null)
        stop();
    else if (position < frames.length)
        play();
};
$('step').onclick = () => {
    stop();
    if (!frames.length && !prepare())
        return;
    next();
};
$('reset').onclick = reset;
$('algorithm').onchange = reset;
$('numbers').onchange = reset;
$('target').onchange = reset;
$('random').onclick = () => {
    $('numbers').value = Array.from({ length: 10 }, () => Math.floor(Math.random() * 90) + 10).join(', ');
    reset();
};
reset();
