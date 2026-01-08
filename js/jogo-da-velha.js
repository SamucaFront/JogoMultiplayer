        let peer = null;
        let conn = null;
        
        let gameState = {
            board: Array(9).fill(null),
            currentPlayer: 'X',
            roomCode: null,
            playerSymbol: null,
            gameActive: false,
            scores: { X: 0, O: 0, draw: 0 },
            isHost: false
        };

        function createRoom() {
            document.getElementById('createBtn').disabled = true;
            document.getElementById('createBtn').textContent = 'Criando sala...';
            
            const peerId = 'ttt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
            peer = new Peer(peerId, {
                debug: 2,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:global.stun.twilio.com:3478' }
                    ]
                }
            });

            peer.on('open', (id) => {
                gameState.roomCode = id;
                gameState.playerSymbol = 'X';
                gameState.isHost = true;
                
                showGameScreen();
                updateStatus('Aguardando oponente se conectar...');
                updateConnectionStatus('connecting');
            });

            peer.on('connection', (connection) => {
                if (conn) {
                    conn.close();
                }
                conn = connection;
                setupConnection();
                gameState.gameActive = true;
                updateStatus('Oponente conectado! Sua vez de jogar.');
                updateConnectionStatus('connected');
            });

            peer.on('disconnected', () => {
                console.log('Peer desconectado, tentando reconectar...');
                peer.reconnect();
            });

            peer.on('error', (err) => {
                console.error('Peer error:', err);
                if (err.type === 'peer-unavailable') {
                    updateStatus('Erro: Sala não encontrada');
                } else {
                    alert('Erro ao criar sala: ' + err.type);
                }
                document.getElementById('createBtn').disabled = false;
                document.getElementById('createBtn').textContent = '🎮 Criar Sala';
            });
        }

        function joinRoom() {
            const roomCode = document.getElementById('roomCodeInput').value.trim();
            
            if (!roomCode) {
                alert('Digite um código de sala válido!');
                return;
            }

            const peerId = 'ttt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
            peer = new Peer(peerId, {
                debug: 2,
                config: {
                    iceServers: [
                        { urls: 'stun:stun.l.google.com:19302' },
                        { urls: 'stun:global.stun.twilio.com:3478' }
                    ]
                }
            });

            peer.on('open', () => {
                conn = peer.connect(roomCode, {
                    reliable: true
                });
                
                setupConnection();
                
                gameState.roomCode = roomCode;
                gameState.playerSymbol = 'O';
                gameState.isHost = false;
                
                showGameScreen();
                updateStatus('Conectando ao oponente...');
                updateConnectionStatus('connecting');
            });

            peer.on('disconnected', () => {
                console.log('Peer desconectado, tentando reconectar...');
                peer.reconnect();
            });

            peer.on('error', (err) => {
                console.error('Peer error:', err);
                if (err.type === 'peer-unavailable') {
                    alert('Sala não encontrada ou já está cheia. Verifique o código.');
                } else {
                    alert('Erro ao conectar: ' + err.type);
                }
            });
        }

        function setupConnection() {
            conn.on('open', () => {
                console.log('Conexão estabelecida!');
                updateConnectionStatus('connected');
                
                if (gameState.isHost) {
                    gameState.gameActive = true;
                    updateStatus('Oponente conectado! Sua vez de jogar.');
                    syncGameState();
                } else {
                    updateStatus('Conectado! Aguarde sua vez...');
                    conn.send({ type: 'join' });
                }
            });

            conn.on('data', (data) => {
                console.log('Dados recebidos:', data);
                handleMessage(data);
            });

            conn.on('close', () => {
                console.log('Conexão fechada');
                updateConnectionStatus('disconnected');
                updateStatus('⚠️ Oponente desconectou!');
                gameState.gameActive = false;
            });

            conn.on('error', (err) => {
                console.error('Connection error:', err);
                updateStatus('❌ Erro na conexão!');
                updateConnectionStatus('disconnected');
            });
        }

        function handleMessage(data) {
            if (data.type === 'join') {
                gameState.gameActive = true;
                syncGameState();
            } else if (data.type === 'move') {
                gameState.board[data.index] = data.player;
                gameState.currentPlayer = data.player === 'X' ? 'O' : 'X';
                
                const winner = checkWinner(gameState.board);
                if (winner) {
                    gameState.gameActive = false;
                    if (winner !== 'draw') {
                        gameState.scores[winner]++;
                    } else {
                        gameState.scores.draw++;
                    }
                }
                
                updateUI();
            } else if (data.type === 'reset') {
                gameState.board = Array(9).fill(null);
                gameState.currentPlayer = 'X';
                gameState.gameActive = true;
                updateUI();
            } else if (data.type === 'sync') {
                gameState.board = data.board;
                gameState.currentPlayer = data.currentPlayer;
                gameState.scores = data.scores;
                gameState.gameActive = data.gameActive;
                updateUI();
            }
        }

        function syncGameState() {
            if (conn && conn.open) {
                conn.send({
                    type: 'sync',
                    board: gameState.board,
                    currentPlayer: gameState.currentPlayer,
                    scores: gameState.scores,
                    gameActive: gameState.gameActive
                });
            }
        }

        function showGameScreen() {
            document.getElementById('setupScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('displayRoomCode').textContent = gameState.roomCode;
            createBoard();
        }

        function createBoard() {
            const board = document.getElementById('board');
            board.innerHTML = '';
            
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.index = i;
                cell.onclick = () => makeMove(i);
                board.appendChild(cell);
            }
        }

        function makeMove(index) {
            if (!gameState.gameActive) return;
            if (gameState.currentPlayer !== gameState.playerSymbol) return;
            if (gameState.board[index]) return;
            if (!conn || !conn.open) {
                alert('Não conectado ao oponente!');
                return;
            }

            gameState.board[index] = gameState.playerSymbol;
            gameState.currentPlayer = gameState.playerSymbol === 'X' ? 'O' : 'X';

            const winner = checkWinner(gameState.board);
            if (winner) {
                gameState.gameActive = false;
                if (winner !== 'draw') {
                    gameState.scores[winner]++;
                } else {
                    gameState.scores.draw++;
                }
            }

            conn.send({
                type: 'move',
                index: index,
                player: gameState.playerSymbol
            });

            updateUI();
        }

        function updateUI() {
            updateBoard();
            updatePlayerIndicator();
            updateScores();

            if (gameState.gameActive) {
                const isMyTurn = gameState.currentPlayer === gameState.playerSymbol;
                updateStatus(isMyTurn ? '🎯 Sua vez!' : '⏳ Vez do oponente...');
            } else {
                const winner = checkWinner(gameState.board);
                if (winner === gameState.playerSymbol) {
                    updateStatus('🎉 Você venceu!');
                } else if (winner === 'draw') {
                    updateStatus('🤝 Empate!');
                } else if (winner) {
                    updateStatus('😔 Você perdeu!');
                }
            }
        }

        function updateBoard() {
            const cells = document.querySelectorAll('.cell');
            cells.forEach((cell, index) => {
                const value = gameState.board[index];
                cell.textContent = value || '';
                cell.className = 'cell';
                if (value) {
                    cell.classList.add('filled', value.toLowerCase());
                }
            });

            const winner = checkWinner(gameState.board);
            if (winner && winner !== 'draw') {
                highlightWinner(getWinningCombination(gameState.board));
            }
        }

        function updatePlayerIndicator() {
            const playerX = document.getElementById('playerX');
            const playerO = document.getElementById('playerO');

            playerX.className = 'player ' + (gameState.currentPlayer === 'X' ? 'active' : 'inactive');
            playerO.className = 'player ' + (gameState.currentPlayer === 'O' ? 'active' : 'inactive');

            document.getElementById('playerXName').textContent = 
                gameState.playerSymbol === 'X' ? 'Você (X)' : 'Oponente (X)';
            document.getElementById('playerOName').textContent = 
                gameState.playerSymbol === 'O' ? 'Você (O)' : 'Oponente (O)';
        }

        function updateStatus(message) {
            const statusEl = document.getElementById('statusMessage');
            statusEl.textContent = message;
            
            statusEl.className = 'status';
            if (message.includes('Aguardando') || message.includes('Conectando')) {
                statusEl.classList.add('waiting');
            } else if (message.includes('vez')) {
                statusEl.classList.add('playing');
            } else if (message.includes('venceu') || message.includes('Empate') || message.includes('perdeu')) {
                statusEl.classList.add('winner');
            } else if (message.includes('Erro') || message.includes('desconectou')) {
                statusEl.classList.add('error');
            }
        }

        function updateConnectionStatus(status) {
            const statusEl = document.getElementById('connectionStatus');
            const textEl = document.getElementById('connectionText');
            
            statusEl.className = 'connection-status ' + status;
            
            if (status === 'connected') {
                textEl.textContent = 'Conectado';
                textEl.style.color = '#28a745';
            } else if (status === 'connecting') {
                textEl.textContent = 'Conectando...';
                textEl.style.color = '#ffc107';
            } else {
                textEl.textContent = 'Desconectado';
                textEl.style.color = '#dc3545';
            }
        }

        function updateScores() {
            document.getElementById('scoreX').textContent = gameState.scores.X;
            document.getElementById('scoreO').textContent = gameState.scores.O;
            document.getElementById('scoreDraw').textContent = gameState.scores.draw;
        }

        function checkWinner(board) {
            const lines = [
                [0, 1, 2], [3, 4, 5], [6, 7, 8],
                [0, 3, 6], [1, 4, 7], [2, 5, 8],
                [0, 4, 8], [2, 4, 6]
            ];

            for (let line of lines) {
                const [a, b, c] = line;
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    return board[a];
                }
            }

            if (board.every(cell => cell !== null)) {
                return 'draw';
            }

            return null;
        }

        function getWinningCombination(board) {
            const lines = [
                [0, 1, 2], [3, 4, 5], [6, 7, 8],
                [0, 3, 6], [1, 4, 7], [2, 5, 8],
                [0, 4, 8], [2, 4, 6]
            ];

            for (let line of lines) {
                const [a, b, c] = line;
                if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                    return line;
                }
            }
            return null;
        }

        function highlightWinner(combination) {
            if (!combination) return;
            const cells = document.querySelectorAll('.cell');
            combination.forEach(index => {
                cells[index].classList.add('winner');
            });
        }

        function resetGame() {
            gameState.board = Array(9).fill(null);
            gameState.currentPlayer = 'X';
            gameState.gameActive = true;

            if (conn && conn.open) {
                conn.send({ type: 'reset' });
            }

            updateUI();
        }

        function copyRoomCode() {
            const code = gameState.roomCode;
            navigator.clipboard.writeText(code).then(() => {
                const btn = event.target;
                const originalText = btn.textContent;
                btn.textContent = '✅ Copiado!';
                btn.style.background = '#218838';
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '#28a745';
                }, 2000);
            }).catch(err => {
                alert('Código: ' + code);
            });
        }

        function leaveRoom() {
            if (conn) {
                conn.close();
            }
            if (peer) {
                peer.destroy();
            }
            
            gameState = {
                board: Array(9).fill(null),
                currentPlayer: 'X',
                roomCode: null,
                playerSymbol: null,
                gameActive: false,
                scores: { X: 0, O: 0, draw: 0 },
                isHost: false
            };
            
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('setupScreen').classList.remove('hidden');
            document.getElementById('roomCodeInput').value = '';
            document.getElementById('createBtn').disabled = false;
            document.getElementById('createBtn').textContent = '🎮 Criar Sala';
        }