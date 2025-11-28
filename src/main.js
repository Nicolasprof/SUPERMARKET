const app = {
    storageKey: 'supermercado_game_data_v3',
    items: [],

    // Posições ajustadas para a nova altura fixa (aprox 850px)
    shelfVerticalPositions: ['19%', '40%', '61%', '82%'],

    emojiMap: {
        'maca': '🍎', 'maçã': '🍎', 'banana': '🍌', 'uva': '🍇', 'melancia': '🍉',
        'limao': '🍋', 'limão': '🍋', 'laranja': '🍊', 'abacaxi': '🍍', 'manga': '🥭',
        'morango': '🍓', 'cereja': '🍒', 'cenoura': '🥕', 'milho': '🌽', 'batata': '🥔',
        'tomate': '🍅', 'cebola': '🧅', 'alho': '🧄', 'brocolis': '🥦', 'brócolis': '🥦',
        'leite': '🥛', 'cafe': '☕', 'café': '☕', 'suco': '🧃', 'agua': '💧', 'água': '💧',
        'cerveja': '🍺', 'vinho': '🍷', 'refri': '🥤', 'refrigerante': '🥤', 'cha': '🍵',
        'pao': '🍞', 'pão': '🍞', 'bolo': '🍰', 'croissant': '🥐', 'arroz': '🍚', 
        'macarrao': '🍝', 'macarrão': '🍝', 'biscoito': '🍪', 'cookie': '🍪',
        'carne': '🥩', 'frango': '🍗', 'bife': '🥩', 'peixe': '🐟', 'camarao': '🍤', 
        'ovo': '🥚', 'ovos': '🥚', 'queijo': '🧀', 'bacon': '🥓',
        'sushi': '🍣', 'hamburguer': '🍔', 'pizza': '🍕', 'hotdog': '🌭',
        'chocolate': '🍫', 'bala': '🍬', 'sorvete': '🍦', 'donut': '🍩', 'mel': '🍯',
        'papel': '🧻', 'sabonete': '🧼', 'shampoo': '🧴', 'faca': '🔪', 
        'flor': '🌻', 'presente': '🎁', 'racao': '🦴', 'ração': '🦴', 'detergente': '🧴'
    },

    fallbackEmojis: ['🛍️', '📦', '🛒', '🥫', '🥡', '🎒'],

    init() {
        this.loadData();
        this.render();

        const savedBg = localStorage.getItem('supermercado_bg_image');
        if (savedBg) {
            // Agora aplica o background no container interno
            document.getElementById('items-container').style.backgroundImage = `url(${savedBg})`;
        }

        if(window.innerWidth > 768) {
            const input = document.getElementById('item-input');
            if (input) input.focus();
        }
    },

    updateBackground(input) {
        if (input.files && input.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const bgData = e.target.result;
                // Ajuste para aplicar no container correto
                const container = document.getElementById('items-container');
                if (container) {
                    container.style.backgroundImage = `url(${bgData})`;
                }
                try {
                    localStorage.setItem('supermercado_bg_image', bgData);
                } catch(err) {
                    console.log("Imagem muito grande para salvar.");
                }
            }
            reader.readAsDataURL(input.files[0]);
        }
    },

    loadData() {
        const data = localStorage.getItem(this.storageKey);
        if (data) {
            try {
                this.items = JSON.parse(data);
            } catch (e) {
                console.error("Erro ao ler JSON", e);
                this.items = [];
            }
        }
    },

    saveData() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.items));
        this.updateUI();
    },

    getEmojiForText(text) {
        const cleanText = text.toLowerCase().trim();
        if (this.emojiMap[cleanText]) return this.emojiMap[cleanText];
        for (let key in this.emojiMap) {
            if (cleanText.includes(key)) return this.emojiMap[key];
        }
        const isEmoji = /\p{Extended_Pictographic}/u.test(cleanText);
        if(isEmoji) return text;
        return this.fallbackEmojis[Math.floor(Math.random() * this.fallbackEmojis.length)];
    },

    handleAddItem(e) {
        e.preventDefault();
        const input = document.getElementById('item-input');
        if (!input) return;

        const rawText = input.value.trim();
        if (!rawText) return;

        const textItems = rawText.split(',').map(t => t.trim()).filter(t => t.length > 0);

        textItems.forEach(text => {
            const emoji = this.getEmojiForText(text);
            const row = Math.floor(Math.random() * 4);
            const topPos = this.shelfVerticalPositions[row];
            const leftPos = 2 + Math.floor(Math.random() * 90); 

            const newItem = {
                id: Date.now() + Math.random(),
                text: text,
                emoji: emoji,
                top: topPos,
                left: leftPos,
                bought: false
            };

            this.items.push(newItem);
            this.addItemToDOM(newItem, true);
        });

        this.saveData();
        input.value = '';
        input.focus();
    },

    buyItem(id) {
        const index = this.items.findIndex(i => i.id === id);
        if (index === -1) return;

        this.showToast(`Comprou ${this.items[index].text}!`);

        const el = document.getElementById(`item-${id}`);
        if (el) {
            el.classList.add('item-buying');
            setTimeout(() => {
                this.items.splice(index, 1);
                this.saveData();
                this.render();
            }, 500);
        }
    },

    resetGame() {
        if(confirm('Limpar lista de compras?')) {
            this.items = [];
            this.saveData();
            this.render();
        }
    },

    showToast(msg) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.style.opacity = '1';
        setTimeout(() => {
            toast.style.opacity = '0';
        }, 2000);
    },

    updateUI() {
        const count = this.items.length;
        const countSpan = document.getElementById('items-count');
        if (countSpan) countSpan.textContent = count;

        const emptyState = document.getElementById('empty-state');
        if(emptyState) {
            emptyState.style.display = count === 0 ? 'flex' : 'none';
        }
    },

    addItemToDOM(item, animate = false) {
        const container = document.getElementById('items-container');
        if (!container) return;

        const el = document.createElement('div');
        el.id = `item-${item.id}`;
        el.className = `absolute floating-item flex flex-col items-center justify-end origin-bottom ${animate ? 'item-pop' : ''}`;

        el.style.left = `${item.left}%`;
        el.style.top = item.top; 
        el.style.transform = 'translateY(-90%)'; 
        el.style.zIndex = Math.floor(Math.random() * 10) + 10; 

        el.onclick = () => this.buyItem(item.id);

        el.innerHTML = `
            <div class="text-6xl drop-shadow-md select-none leading-none">${item.emoji}</div>
            <div class="bg-white/90 px-2 py-0.5 rounded-full text-[11px] font-bold shadow-sm text-slate-700 mt-1 whitespace-nowrap border border-orange-200 min-w-fit text-center">
                ${item.text}
            </div>
        `;

        container.appendChild(el);
    },

    render() {
        const container = document.getElementById('items-container');
        if (!container) return;

        container.innerHTML = '';
        this.items.forEach(item => {
            this.addItemToDOM(item, false);
        });
        this.updateUI();
    }
};

window.onload = () => app.init();
window.app = app;
