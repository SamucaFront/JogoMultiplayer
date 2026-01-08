    let peer = null;
        let conn = null;
        let roomCode = null;
        let isHost = false;

        let gameState = {
            playerScore: 0,
            opponentScore: 0,
            currentRound: 1,
            maxRounds: 3,
            playerChoice: null,
            opponentChoice: null,
            playerReady: false,
            opponentReady: false
        };

        // Inicializar conexão
        function init() {
            roomCode = localStorage.getItem('gameRoomCode');
            isHost = localStorage.getItem('isHost') === 'true';

            if (!roomCode) {
                alert('Erro: Nenhuma sala encontrada!');
                window.location.href = 'index.html';
                return;
            }

            if (isHost) {
                peer = new Peer(roomCode);
                peer.on('open', () => {
                    console.log('Host aguardando conexão...');
                });

                peer.on('connection', (connection) => {
                    conn = connection;
                    setupConnection();
                });
            } else {
                peer = new Peer();
                peer.on('open', () => {
                    conn = peer.connect(roomCode);
                    setupConnection();
                });
            }

            peer.on('error', (err) => {
                alert('Erro na conexão!');
                window.location.href = 'index.html';
            });
        }

        // Configurar conexão
        function setupConnection() {
            conn.on('open', () => {
                updateConnectionStatus(true);
            });

            conn.on('data', (data) => {
                handleMessage(data);
            });

            conn.on('close', () => {
                updateConnectionStatus(false);
                alert('Oponente desconectou!');
                setTimeout(() => window.location.href = 'index.html', 2000);
            });
        }

        // Atualizar status de conexão
        function updateConnectionStatus(connected) {
            const statusEl = document.getElementById('connectionStatus');
            if (connected) {
                statusEl.textContent = '🟢 Conectado com oponente';
                statusEl.className = 'connection-status';
            } else {
                statusEl.textContent = '🔴 Desconectado';
                statusEl.className = 'connection-status disconnected';
            }
        }

        // Fazer escolha
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const choice = e.currentTarget.dataset.choice;
                makeChoice(choice);
            });
        });

        function makeChoice(choice) {
            gameState.playerChoice = choice;
            gameState.playerReady = true;

            // Desabilita botões
            document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
            document.getElementById('gameStatus').textContent = 'Aguardando oponente...';

            // Envia escolha
            conn.send({
                type: 'choice',
                choice: choice
            });

            // Verifica se ambos estão prontos
            checkBothReady();
        }

        // Receber mensagens
        function handleMessage(data) {
            if (data.type === 'choice') {
                gameState.opponentChoice = data.choice;
                gameState.opponentReady = true;
                checkBothReady();
            } else if (data.type === 'reset') {
                resetGame();
            }
        }

        // Verificar se ambos escolheram
        function checkBothReady() {
            if (gameState.playerReady && gameState.opponentReady) {
                setTimeout(() => showResult(), 500);
            }
        }

        // Mostrar resultado
        function showResult() {
            const icons = { pedra: '✊', papel: '✋', tesoura: '✌️' };
            
            document.getElementById('playerChoice').textContent = icons[gameState.playerChoice];
            document.getElementById('opponentChoice').textContent = icons[gameState.opponentChoice];
            
            document.getElementById('choicesContainer').classList.add('hidden');
            document.getElementById('resultDisplay').classList.remove('hidden');

            const result = determineWinner(gameState.playerChoice, gameState.opponentChoice);
            
            setTimeout(() => displayRoundResult(result), 1000);
        }

        // Determinar vencedor
        function determineWinner(player, opponent) {
            if (player === opponent) return 'draw';
            
            if ((player === 'pedra' && opponent === 'tesoura') ||
                (player === 'papel' && opponent === 'pedra') ||
                (player === 'tesoura' && opponent === 'papel')) {
                return 'win';
            }
            
            return 'lose';
        }

        // Exibir resultado da rodada
        function displayRoundResult(result) {
            const resultEl = document.getElementById('roundResult');
            resultEl.className = 'round-result ' + result;
            
            if (result === 'win') {
                resultEl.textContent = 'Você venceu esta rodada!';
                gameState.playerScore++;
            } else if (result === 'lose') {
                resultEl.textContent = 'Oponente venceu esta rodada!';
                gameState.opponentScore++;
            } else {
                resultEl.textContent = 'Empate!';
            }
            
            updateScores();
            
            setTimeout(() => nextRound(), 2500);
        }

        // Atualizar placar
        function updateScores() {
            document.getElementById('playerScore').textContent = gameState.playerScore;
            document.getElementById('opponentScore').textContent = gameState.opponentScore;
            document.getElementById('roundNumber').textContent = `Round ${gameState.currentRound}/${gameState.maxRounds}`;
        }

        // Próxima rodada
        function nextRound() {
            gameState.currentRound++;
            
            if (gameState.currentRound <= gameState.maxRounds) {
                // Reset para próxima rodada
                gameState.playerChoice = null;
                gameState.opponentChoice = null;
                gameState.playerReady = false;
                gameState.opponentReady = false;
                
                document.getElementById('resultDisplay').classList.add('hidden');
                document.getElementById('choicesContainer').classList.remove('hidden');
                document.querySelectorAll('.choice-btn').forEach(b => b.disabled = false);
                document.getElementById('gameStatus').textContent = 'Escolha sua jogada!';
                updateScores();
            } else {
                showFinalResult();
            }
        }

        // Mostrar resultado final
        function showFinalResult() {
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('finalScreen').classList.remove('hidden');

            const finalResultEl = document.getElementById('finalResult');
            const trophyIcon = document.getElementById('trophyIcon');
            
            if (gameState.playerScore > gameState.opponentScore) {
                finalResultEl.textContent = 'Você Venceu!';
                finalResultEl.className = 'final-title win';
                trophyIcon.textContent = '🏆';
            } else if (gameState.playerScore < gameState.opponentScore) {
                finalResultEl.textContent = 'Você Perdeu!';
                finalResultEl.className = 'final-title lose';
                trophyIcon.textContent = '😔';
            } else {
                finalResultEl.textContent = 'Empate!';
                finalResultEl.className = 'final-title';
                trophyIcon.textContent = '🤝';
            }
            
            document.getElementById('finalPlayerScore').textContent = gameState.playerScore;
            document.getElementById('finalOpponentScore').textContent = gameState.opponentScore;
        }

        // Jogar novamente
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            conn.send({ type: 'reset' });
            resetGame();
        });

        // Resetar jogo
        function resetGame() {
            gameState = {
                playerScore: 0,
                opponentScore: 0,
                currentRound: 1,
                maxRounds: 3,
                playerChoice: null,
                opponentChoice: null,
                playerReady: false,
                opponentReady: false
            };

            document.getElementById('finalScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('resultDisplay').classList.add('hidden');
            document.getElementById('choicesContainer').classList.remove('hidden');
            document.querySelectorAll('.choice-btn').forEach(b => b.disabled = false);
            
            updateScores();
            document.getElementById('gameStatus').textContent = 'Escolha sua jogada!';
        }

        // Voltar ao menu
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            if (confirm('Deseja sair do jogo?')) {
                if (conn) conn.close();
                if (peer) peer.destroy();
                localStorage.removeItem('gameRoomCode');
                localStorage.removeItem('isHost');
                window.location.href = 'index.html';
            }
        });

        document.getElementById('mainMenuBtn').addEventListener('click', () => {
            if (conn) conn.close();
            if (peer) peer.destroy();
            localStorage.removeItem('gameRoomCode');
            localStorage.removeItem('isHost');
            window.location.href = 'index.html';
        });

        // Iniciar ao carregar
        init();