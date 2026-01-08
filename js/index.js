 // Lista de jogos
        const games = [
            { name: 'Jogo da Velha', icon: '⭕❌', file: 'jogo-da-velha.html' },
            { name: 'Pedra, Papel e Tesoura', icon: '✊✋✌️', file: 'pedra-papel-tesoura.html' }
        ];

        let peer = null;
        let conn = null;
        let roomCode = null;
        let isHost = false;
        let selectedGame = null;

        // Trocar telas
        function changeScreen(screenId) {
            document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
            document.getElementById(screenId).classList.add('active');
        }

        // Criar sala
        document.getElementById('createRoomBtn').addEventListener('click', () => {
            const peerId = 'match-' + Math.random().toString(36).substring(2, 10);
            peer = new Peer(peerId);

            peer.on('open', (id) => {
                roomCode = id;
                isHost = true;
                
                document.getElementById('displayRoomCode').textContent = roomCode;
                changeScreen('waitingScreen');
            });

            peer.on('connection', (connection) => {
                conn = connection;
                setupConnection();
                
                // Host sorteia o jogo
                setTimeout(() => {
                    const randomGame = games[Math.floor(Math.random() * games.length)];
                    selectedGame = randomGame;
                    
                    // Envia o jogo para o outro jogador
                    conn.send({ type: 'game-selected', game: randomGame });
                    
                    showGameSelection(randomGame);
                }, 1000);
            });

            peer.on('error', (err) => {
                alert('Erro ao criar sala: ' + err.type);
                changeScreen('homeScreen');
            });
        });

        // Entrar na sala
        document.getElementById('joinRoomBtn').addEventListener('click', () => {
            const code = document.getElementById('joinRoomInput').value.trim();
            
            if (!code) {
                alert('Digite um código válido!');
                return;
            }

            changeScreen('connectingScreen');

            peer = new Peer();

            peer.on('open', () => {
                conn = peer.connect(code);
                isHost = false;
                roomCode = code;
                setupConnection();
            });

            peer.on('error', (err) => {
                alert('Erro ao conectar: Sala não encontrada');
                changeScreen('homeScreen');
            });
        });

        // Configurar conexão
        function setupConnection() {
            conn.on('open', () => {
                changeScreen('matchFoundScreen');
                
                if (!isHost) {
                    // Cliente envia confirmação
                    conn.send({ type: 'joined' });
                }
            });

            conn.on('data', (data) => {
                if (data.type === 'game-selected') {
                    selectedGame = data.game;
                    showGameSelection(data.game);
                } else if (data.type === 'joined' && isHost) {
                    // Host recebeu confirmação do cliente
                    console.log('Cliente conectado!');
                }
            });

            conn.on('close', () => {
                alert('Oponente desconectou!');
                changeScreen('homeScreen');
            });

            conn.on('error', (err) => {
                alert('Erro na conexão!');
                changeScreen('homeScreen');
            });
        }

        // Mostrar jogo selecionado
        function showGameSelection(game) {
            document.getElementById('selectedGameIcon').textContent = game.icon;
            document.getElementById('selectedGameName').textContent = game.name;
            
            setTimeout(() => {
                document.getElementById('redirectBtn').style.display = 'block';
            }, 1000);
        }

        // Redirecionar para o jogo
        document.getElementById('redirectBtn').addEventListener('click', () => {
            if (selectedGame) {
                // Salva o código da sala e se é host no localStorage
                localStorage.setItem('gameRoomCode', roomCode);
                localStorage.setItem('isHost', isHost);
                
                // Redireciona para o jogo
                window.location.href = selectedGame.file;
            }
        });

        // Copiar código
        function copyRoomCode() {
            const code = roomCode;
            navigator.clipboard.writeText(code).then(() => {
                const btn = event.target;
                const originalText = btn.textContent;
                btn.textContent = '✅ Copiado!';
                btn.style.background = '#218838';
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '#28a745';
                }, 2000);
            }).catch(() => {
                alert('Código: ' + code);
            });
        }

        // Cancelar sala
        document.getElementById('cancelRoomBtn').addEventListener('click', () => {
            if (peer) peer.destroy();
            if (conn) conn.close();
            changeScreen('homeScreen');
        });