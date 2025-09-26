// NDCデータ
const NDC_DATA = {
    '0':{'name':'総記','sub':{'010':'図書館学','020':'図書、書誌学','030':'百科事典','040':'一般論文集','070':'ジャーナリズム'}},
    '1':{'name':'哲学','sub':{'110':'哲学各論','120':'東洋思想','130':'西洋哲学','140':'心理学','150':'倫理学','160':'宗教'}},
    '2':{'name':'歴史','sub':{'210':'日本史','220':'アジア史','230':'ヨーロッパ史','250':'北アメリカ史','290':'地理、地誌、紀行'}},
    '3':{'name':'社会科学','sub':{'310':'政治','320':'法律','330':'経済','340':'財政','360':'社会','370':'教育'}},
    '4':{'name':'自然科学','sub':{'410':'数学','420':'物理学','430':'化学','440':'天文学、宇宙科学','450':'地球科学、地学','460':'生物科学','470':'植物学','480':'動物学'}},
    '5':{'name':'技術','sub':{'510':'建設工学','520':'建築学','530':'機械工学','540':'電気工学','550':'電子工学','580':'製造業','590':'家政学、生活科学'}},
    '6':{'name':'産業','sub':{'610':'農業','620':'園芸','630':'蚕糸業','650':'商業','660':'水産業','680':'運輸、交通'}},
    '7':{'name':'芸術','sub':{'710':'彫刻','720':'絵画','730':'版画','740':'写真','750':'工芸','760':'音楽','770':'演劇','780':'スポーツ、体育'}},
    '8':{'name':'言語','sub':{'810':'日本語','820':'中国語','830':'英語','840':'ドイツ語','870':'スペイン語','890':'その他の諸言語'}},
    '9':{'name':'文学','sub':{'910':'日本文学','920':'中国文学','930':'英米文学','940':'ドイツ文学','950':'フランス文学','980':'ロシア文学'}}
};

// --- 状態管理変数 ---
let currentMajorKey, currentMinorCode, currentMinorName;
let readCategories = new Set(JSON.parse(localStorage.getItem('read_categories')) || []);
const totalMinorCategories = Object.values(NDC_DATA).reduce((sum, major) => sum + Object.keys(major.sub).length, 0);
let progressChart = null; // グラフのインスタンスを保持する変数

// --- HTML要素の取得 ---
const steps = document.querySelectorAll('.step');
const startButton = document.getElementById('start-button');
const majorCategoryDisplay = document.getElementById('major-category-display');
const redrawMajorButton = document.getElementById('redraw-major-button');
const showMinorButton = document.getElementById('show-minor-button');
const minorCategoryCode = document.getElementById('minor-category-code');
const minorCategoryName = document.getElementById('minor-category-name');
const goToLibraryButton = document.getElementById('go-to-library-button');
const searchEbookButton = document.getElementById('search-ebook-button');
const ebookSearchText = document.getElementById('ebook-search-text');
const ebookLink = document.getElementById('ebook-link');
const restartButtons = document.querySelectorAll('.restart-button');
const markAsReadButtons = document.querySelectorAll('.mark-as-read-button');
const progressText = document.getElementById('progress-text');
const chartCanvas = document.getElementById('progress-chart');

// --- 関数定義 ---
function showStep(stepId) {
    steps.forEach(step => {
        step.style.display = step.id === stepId ? 'flex' : 'none';
    });
}

function displayMajorCategory() {
    const majorKeys = Object.keys(NDC_DATA);
    currentMajorKey = majorKeys[Math.floor(Math.random() * majorKeys.length)];
    const majorData = NDC_DATA[currentMajorKey];
    majorCategoryDisplay.textContent = `大分類: ${currentMajorKey}00番台 ${majorData.name}`;
    showStep('step2-major');
}

function displayMinorCategory() {
    const subCategories = NDC_DATA[currentMajorKey].sub;
    const minorKeys = Object.keys(subCategories);
    currentMinorCode = minorKeys[Math.floor(Math.random() * minorKeys.length)];
    currentMinorName = subCategories[currentMinorCode];
    
    minorCategoryCode.textContent = `NDC ${currentMinorCode}`;
    minorCategoryName.textContent = currentMinorName;
    showStep('step3-minor');
}

function displayEbookLink() {
    const linkText = `Kindleで「${currentMinorName}」を検索する`;
    const searchQuery = `NDC ${currentMinorCode} ${currentMinorName}`;
    const encodedQuery = encodeURIComponent(searchQuery);
    
    ebookSearchText.textContent = `「${currentMinorName}」に関連する電子書籍をKindleで探してみましょう。`;
    ebookLink.textContent = linkText;
    ebookLink.href = `https://www.amazon.co.jp/s?k=${encodedQuery}&i=digital-text`;
    showStep('step4b-ebook');
}

function saveProgress() {
    localStorage.setItem('read_categories', JSON.stringify([...readCategories]));
}

function drawChart() {
    const readCount = readCategories.size;
    const unreadCount = totalMinorCategories - readCount;
    const percentage = ((readCount / totalMinorCategories) * 100).toFixed(1);

    progressText.innerHTML = `現在のあなたの読書世界は <b>${percentage}%</b> 広がりました。`;
    
    // 既存のグラフがあれば破棄する
    if (progressChart) {
        progressChart.destroy();
    }

    const data = {
        labels: ['読破した分類', 'まだ見ぬ分類'],
        datasets: [{
            data: [readCount, unreadCount],
            backgroundColor: ['#ff9999', '#66b3ff'],
            hoverOffset: 4
        }]
    };
    
    const ctx = chartCanvas.getContext('2d');
    progressChart = new Chart(ctx, {
        type: 'doughnut',
        data: data,
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'あなたの読書世界',
                    font: { size: 16 }
                }
            }
        },
    });
    
    showStep('step5-graph');
}

// --- イベントリスナーの設定 ---
startButton.addEventListener('click', displayMajorCategory);
redrawMajorButton.addEventListener('click', displayMajorCategory);
showMinorButton.addEventListener('click', displayMinorCategory);
goToLibraryButton.addEventListener('click', () => showStep('step4a-library'));
searchEbookButton.addEventListener('click', displayEbookLink);

restartButtons.forEach(button => {
    button.addEventListener('click', () => showStep('step1-start'));
});

markAsReadButtons.forEach(button => {
    button.addEventListener('click', () => {
        if (currentMinorCode) {
            readCategories.add(currentMinorCode);
            saveProgress();
            drawChart();
        }
    });
});