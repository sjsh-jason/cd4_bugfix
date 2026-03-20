class SnakeGame {
    constructor() {
        try {
            this.canvas = document.getElementById('gameCanvas');
            if (!this.canvas) {
                throw new Error('Game canvas not found');
            }

            this.ctx = this.canvas.getContext('2d');
            if (!this.ctx) {
                throw new Error('Failed to get canvas context');
            }

            this.gridSize = 20;
            this.cellSize = 20;

            // 蛇的初始位置和方向
            this.snake = [
                {x: 10, y: 10},
                {x: 9, y: 10},
                {x: 8, y: 10}
            ];
            this.direction = 'right';
            this.nextDirection = 'right';

            // 食物位置（多个）
            this.foods = this.generateFoods();

            // 游戏状态
            this.score = 0;
            this.highScore = localStorage.getItem('highScore') || 0;
            this.gameRunning = false;
            this.gameSpeed = 110; // 速度10的值是110ms
            this.gameLoopInterval = null;

            // 绑定事件
            this.bindEvents();
            this.updateDisplay();
            this.draw();

            console.log('Snake game initialized successfully');
        } catch (error) {
            console.error('Error initializing game:', error.message);
            // 显示友好的错误信息
            const errorDiv = document.createElement('div');
            errorDiv.className = 'game-error';
            errorDiv.innerHTML = `
                <div class="error-content">
                    <h2>游戏初始化失败</h2>
                    <p>错误信息: ${error.message}</p>
                    <button id="retryBtn">重试</button>
                </div>
            `;
            document.body.appendChild(errorDiv);

            document.getElementById('retryBtn').addEventListener('click', () => {
                location.reload();
            });
        }
    }

    bindEvents() {
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // 鼠标点击事件
        this.canvas.addEventListener('click', (e) => this.handleMouseClick(e));

        // 按钮事件
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        document.getElementById('pauseBtn').addEventListener('click', () => this.pauseGame());
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());

        // 速度控制事件
        document.getElementById('speedSlider').addEventListener('input', (e) => this.handleSpeedChange(e));
    }

    handleKeyPress(e) {
        if (!this.gameRunning) return;

        const key = e.key;
        switch(key) {
            case 'ArrowUp':
                if (this.direction !== 'down') this.nextDirection = 'up';
                break;
            case 'ArrowDown':
                if (this.direction !== 'up') this.nextDirection = 'down';
                break;
            case 'ArrowLeft':
                if (this.direction !== 'right') this.nextDirection = 'left';
                break;
            case 'ArrowRight':
                if (this.direction !== 'left') this.nextDirection = 'right';
                break;
        }
    }

    handleMouseClick(e) {
        if (!this.gameRunning) return;

        // 获取画布相对坐标
        const rect = this.canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        // 转换为网格坐标
        const gridX = Math.floor(clickX / this.cellSize);
        const gridY = Math.floor(clickY / this.cellSize);

        // 获取蛇头位置
        const head = this.snake[0];

        // 计算相对位置
        const deltaX = gridX - head.x;
        const deltaY = gridY - head.y;

        // 如果点击的是蛇头位置，忽略
        if (deltaX === 0 && deltaY === 0) return;

        // 根据相对位置确定方向（优先选择距离更远的轴）
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // 水平方向移动距离更大
            if (deltaX > 0 && this.direction !== 'left') {
                this.nextDirection = 'right';
            } else if (deltaX < 0 && this.direction !== 'right') {
                this.nextDirection = 'left';
            }
        } else if (Math.abs(deltaY) > 0) {
            // 垂直方向移动距离更大或相等
            if (deltaY > 0 && this.direction !== 'up') {
                this.nextDirection = 'down';
            } else if (deltaY < 0 && this.direction !== 'down') {
                this.nextDirection = 'up';
            }
        }
    }

    handleSpeedChange(e) {
        const speed = parseInt(e.target.value);
        document.getElementById('speedValue').textContent = speed;

        // 速度值越大，间隔时间越短（速度越快）
        // 速度1 = 210ms, 速度20 = 20ms（保持和原来速度10相同的速度）
        // 添加边界检查，防止速度为负数
        const calculatedSpeed = 220 - speed * 10;
        this.gameSpeed = Math.max(10, Math.min(210, calculatedSpeed)); // 限制在10-210ms范围内

        // 如果游戏正在运行，重新启动游戏循环以应用新速度
        if (this.gameRunning) {
            clearInterval(this.gameLoopInterval);
            this.gameLoopInterval = setInterval(() => this.gameLoop(), this.gameSpeed);
        }
    }

    startGame() {
        if (this.gameRunning) return;

        this.gameRunning = true;
        this.gameLoopInterval = setInterval(() => this.gameLoop(), this.gameSpeed);

        // 更新按钮状态
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
    }

    pauseGame() {
        if (!this.gameRunning) return;

        this.gameRunning = false;
        clearInterval(this.gameLoopInterval);

        // 更新按钮状态
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }

    restartGame() {
        this.pauseGame();
        this.snake = [
            {x: 10, y: 10},
            {x: 9, y: 10},
            {x: 8, y: 10}
        ];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.foods = this.generateFoods();
        this.score = 0;
        this.updateDisplay();
        this.draw();
    }

    gameLoop() {
        this.direction = this.nextDirection;
        this.update();
        this.draw();
    }

    update() {
        // 计算新头部位置
        const head = {...this.snake[0]};

        switch(this.direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }

        // 穿墙处理：从对面出来
        if (head.x < 0) {
            head.x = this.gridSize - 1;
        } else if (head.x >= this.gridSize) {
            head.x = 0;
        }

        if (head.y < 0) {
            head.y = this.gridSize - 1;
        } else if (head.y >= this.gridSize) {
            head.y = 0;
        }

        // 检测是否撞到自己
        if (this.checkSelfCollision(head)) {
            this.gameOver();
            return;
        }

        // 添加新头部
        this.snake.unshift(head);

        // 检测是否吃到食物
        let ateFood = false;
        for (let i = 0; i < this.foods.length; i++) {
            if (head.x === this.foods[i].x && head.y === this.foods[i].y) {
                this.score += 10;
                this.foods.splice(i, 1); // 移除被吃掉的食物
                ateFood = true;

                // 如果所有食物都被吃完，生成新的一批食物
                if (this.foods.length === 0) {
                    this.foods = this.generateFoods();
                }

                this.updateDisplay();
                break;
            }
        }

        if (!ateFood) {
            // 如果没吃到食物，移除尾部
            this.snake.pop();
        }
    }

    checkSelfCollision(head) {
        // 撞自己检测
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                return true;
            }
        }
        return false;
    }

    generateFoods() {
        // 随机生成1到10个食物
        const count = Math.floor(Math.random() * 10) + 1;
        const foods = [];

        for (let i = 0; i < count; i++) {
            let food;
            let attempts = 0;
            do {
                food = {
                    x: Math.floor(Math.random() * this.gridSize),
                    y: Math.floor(Math.random() * this.gridSize)
                };
                attempts++;
                // 防止无限循环
                if (attempts > 100) break;
            } while (this.isFoodOnSnake(food) || this.isFoodInList(food, foods));

            foods.push(food);
        }

        return foods;
    }

    isFoodInList(food, foodList) {
        for (let f of foodList) {
            if (food.x === f.x && food.y === f.y) {
                return true;
            }
        }
        return false;
    }

    isFoodOnSnake(food) {
        for (let segment of this.snake) {
            if (food.x === segment.x && food.y === segment.y) {
                return true;
            }
        }
        return false;
    }

    draw() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制网格
        this.drawGrid();

        // 绘制蛇
        this.drawSnake();

        // 绘制食物
        this.drawFood();
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 1;

        for (let i = 0; i <= this.gridSize; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, this.canvas.height);
            this.ctx.stroke();

            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(this.canvas.width, i * this.cellSize);
            this.ctx.stroke();
        }
    }

    drawSnake() {
        this.snake.forEach((segment, index) => {
            this.ctx.fillStyle = index === 0 ? '#4CAF50' : '#66BB6A';
            this.ctx.fillRect(
                segment.x * this.cellSize + 1,
                segment.y * this.cellSize + 1,
                this.cellSize - 2,
                this.cellSize - 2
            );
        });
    }

    drawFood() {
        this.ctx.fillStyle = '#FF5722';
        for (let food of this.foods) {
            this.ctx.fillRect(
                food.x * this.cellSize + 1,
                food.y * this.cellSize + 1,
                this.cellSize - 2,
                this.cellSize - 2
            );
        }
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('length').textContent = this.snake.length;
    }

    gameOver() {
        this.gameRunning = false;
        clearInterval(this.gameLoopInterval);

        // 更新最高分
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore);
            this.updateDisplay();
        }

        // 显示游戏结束信息（使用更友好的方式）
        const gameOverDiv = document.createElement('div');
        gameOverDiv.className = 'game-over-modal';
        gameOverDiv.innerHTML = `
            <div class="modal-content">
                <h2>游戏结束！</h2>
                <p>你的得分是: ${this.score}</p>
                <button id="closeModalBtn">确定</button>
            </div>
        `;
        document.body.appendChild(gameOverDiv);

        // 添加点击事件关闭模态框
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            gameOverDiv.remove();
        });

        // 重置按钮状态
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});