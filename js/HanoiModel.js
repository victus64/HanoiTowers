// Модель Ханойских башенок
/* Зависимости (пока модулю самому ничего не нужно)
var EventEmitter = require('events').EventEmitter
  , spawn = require('child_process').spawn;
 */
/**
 * Модуль отдает объект HanoiModel;
 */
// Состояние
function HanoiModel(n) {
    // Стержни
    this.N = n;
    // 3 стержня. Самая нижняя позиция на стержне 0, вверх не больше 63
    this.Sticks = [(function (n) {
        //assert
        var stick = [];
        for (var i = 0; i < n; i++) {
            stick.push(i);
        }
        return stick;
    })(n), [], []];
    this.MoveHead = function (lvl, from, to) {
        if (lvl == this.Sticks[from].length - 1) {
            // Перемещаем самое верхнее кольцо
            this.Sticks[to].push(this.Sticks[from].pop());
        }
    };
    // 0 — самое большое кольцо внизу, больший номер — кольцо меньше.
    this.canMove = function (from, to) {
        if (from === to || from < 0 || to < 0 || from > 2 || to > 2) return false;
        var src = this.Sticks[from];
        if (!src.length) return false;
        var dst = this.Sticks[to];
        if (!dst.length) return true;
        return src[src.length - 1] > dst[dst.length - 1];
    };
    this.move = function (from, to) {
        if (!this.canMove(from, to)) return false;
        this.MoveHead(this.Sticks[from].length - 1, from, to);
        return true;
    };
    this.solved = function () {
        return this.Sticks[2].length === this.N;
    };
}
