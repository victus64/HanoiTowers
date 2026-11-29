function InitCanvas(name) {
    var g = {};
    g.canvas = document.getElementById(name);
    g.ctx = g.canvas.getContext('2d'); // Получаем 2D контекст
    // Ниже выполняем рисование
    // Закрашиваем весь canvas
    g.ctx.fillStyle = "#FCFCF3";
    g.ctx.fillRect(0, 0, g.canvas.width, g.canvas.height);
    return g;
}

function Start() {
    var countInput = document.getElementById("disk-count");
    var count = countInput ? Number(countInput.value) : 5;
    if (!count || count < 3) count = 3;
    if (count > 8) count = 8;
    var view = new HanoiView(new HanoiModel(count), "HanoiTower");
    view.bind();
    view.DrawAll();
    return view;
}

function circle(n, vm) {
    if (!vm) vm = HVModel; // Если вью-модель не передали - модель по умолчанию.
    this.vm = vm; // Запоминаем в каком окружении работаем
    this.state = 'free';
    this.n = n;
    var w = vm.canvas.width, h = vm.canvas.height;
    this.h = 0 ^ (h / 2 / Math.max(vm.N, 5)); // Толщина кольца (считая, что меньше 5-ти не бывает)
    this.r = 0 ^ ((w / 80) + (vm.N - n) * ((w / 7) - (w / 80)) / vm.N); // радиус кольца
    this.color = vm.circleColors[n];
    this.ok = function () {
        return !(0 >= this.n || this.n > vm.N);
    };
    this.onStick = function (s, p) {
        this.state = 'onStick';
        this.s = s;
        this.p = p;
        var w = this.vm.canvas.width, h = this.vm.canvas.height;
        this.x = 0 ^ (w / 6 * (s * 2 + 1)); // Центр стержня по горизонтали
        this.y = h - this.h * (p + 2); // Верхняя точка кольца
        this.ok = function () {
            return !(0 >= this.s || this.s > 2 || 0 >= this.p || this.p > this.vm.N || 0 >= this.n || this.n > this.vm.N);
        };
        return this;
    };
    this.Draw = function (lifted) {
        if (this.state != 'onStick') return false;
        this.vm.ctx.fillStyle = this.color;
        var ctx = this.vm.ctx;
        var y = this.y - (lifted ? this.h : 0);
        var $h = 0 ^ this.h / 2; // Половина высоты для скругленных краев
        var $r = $h * 1.3, $s = 0^$h*0.53;
        ctx.fillRect(this.x - this.r + $s, y, this.r * 2 - 2*$s, this.h);
        ctx.beginPath();
        ctx.arc(this.x - this.r + $r, y + $h, $r, Math.PI * 0.71, Math.PI * 1.29, false);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.r - $r, y + $h, $r, Math.PI * 1.71, Math.PI * 0.29, false);
        ctx.closePath();
        ctx.fill();
        if (lifted) {
            ctx.strokeStyle = "#1a1a1a";
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - this.r, y, this.r * 2, this.h);
        }
        return true;
    };
}

function HanoiView(hmodel, canvasName) {
    var g = InitCanvas(canvasName); 
    this.canvas = g.canvas;
    this.ctx = g.ctx;
    this.model = hmodel;
    this.N = hmodel.N;
    this.circleColors = (function (n) {
        var cc = [];
        for (var i = 0; i < n; i++) {
            cc[i] = "hsl(" + (18 + (i / n) * 200) + ", 72%, 46%)";
        }
        return cc;
    })(this.N);
    this.selected = null;
    this.moves = 0;
    this.DrawCircle = function (s, p, n) {
        var lifted = this.selected === s && p === this.model.Sticks[s].length - 1;
        return (new circle(n, this)).onStick(s, p).Draw(lifted);
    };
    this.DrawAll = function () {
        var ctx = this.ctx;
        var w = this.canvas.width;
        var h = this.canvas.height;
        ctx.fillStyle = "#FCFCF3";
        ctx.fillRect(0, 0, w, h);
        var baseY = h - 18;
        ctx.fillStyle = "#5c4030";
        ctx.fillRect(24, baseY, w - 48, 14);
        ctx.fillStyle = "#8a6a45";
        for (var s = 0; s < 3; s++) {
            var x = 0 ^ (w / 6 * (s * 2 + 1));
            ctx.fillRect(x - 4, 28, 8, baseY - 28);
        }
        for (var i = 0; i < this.model.Sticks.length; i++) {
            for (var j = 0; j < this.model.Sticks[i].length; j++) {
                this.DrawCircle(i, j, this.model.Sticks[i][j]);
            }
        }
        this.report();
    };
    this.report = function (extra) {
        var status = document.getElementById("status");
        var moves = document.getElementById("moves");
        if (moves) moves.textContent = "Ходов: " + this.moves;
        if (!status) return;
        if (this.model.solved()) {
            var least = (1 << this.model.N) - 1;
            status.textContent = "Готово за " + this.moves + " ходов. Меньше " + least + " не бывает.";
            return;
        }
        if (extra) {
            status.textContent = extra;
            return;
        }
        if (this.selected == null) {
            status.textContent = "Перенесите все кольца на правый стержень. Кликните стержень, чтобы взять верхнее.";
            return;
        }
        status.textContent = "Кольцо взято. Кликните стержень, куда его поставить.";
    };
    this.stickAt = function (x) {
        var band = this.canvas.width / 3;
        if (x < band) return 0;
        if (x < band * 2) return 1;
        return 2;
    };
    this.onClick = function (event) {
        if (this.model.solved()) return;
        var rect = this.canvas.getBoundingClientRect();
        var x = (event.clientX - rect.left) * (this.canvas.width / rect.width);
        var stick = this.stickAt(x);
        if (this.selected == null) {
            if (!this.model.Sticks[stick].length) {
                this.report("На этом стержне нет колец.");
                return;
            }
            this.selected = stick;
            this.DrawAll();
            return;
        }
        if (this.selected === stick) {
            this.selected = null;
            this.DrawAll();
            return;
        }
        if (!this.model.move(this.selected, stick)) {
            this.report("Нельзя класть большее кольцо на меньшее.");
            return;
        }
        this.moves += 1;
        this.selected = null;
        this.DrawAll();
    };
    this.bind = function () {
        var self = this;
        this.canvas.onclick = function (event) { self.onClick(event); };
        var restart = document.getElementById("restart");
        if (restart) restart.onclick = function () { Start(); };
    };
}


