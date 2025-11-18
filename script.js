// --- Seletores (Variáveis Globais) ---
const clientForm = document.getElementById('clientForm');
const searchCepBtn = document.getElementById('searchCep');
const cepInput = document.getElementById('cep');
const logradouroInput = document.getElementById('logradouro');
const bairroInput = document.getElementById('bairro');
const cidadeInput = document.getElementById('cidade');
const estadoInput = document.getElementById('estado');
const formMessage = document.getElementById('formMessage');
const clientList = document.getElementById('clientList');
const weatherInfo = document.getElementById('weatherInfo');

// Variável para a chave da API (APENAS PARA USO REAL)
// const OPENWEATHER_API_KEY = 'SUA_CHAVE_AQUI'; 


// --- 1. Inicialização ---
document.addEventListener('DOMContentLoaded', function() {
    loadClients();
    showEmptyWeatherState();
});

// --- 2. Formatadores de Input ---

/**
 * Formatação do CEP para 00000-000.
 */
cepInput.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 5) {
        // Garante que apenas os primeiros 8 dígitos sejam usados
        value = value.substring(0, 5) + '-' + value.substring(5, 8);
    } else if (value.length > 8) {
        value = value.substring(0, 8); 
    }
    e.target.value = value;
});

/**
 * Formatação de telefone para (00) 00000-0000.
 */
document.getElementById('telefone').addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length > 11) {
        value = value.substring(0, 11);
    }

    if (value.length > 6) {
        value = value.replace(/^(\d{2})(\d{4,5})(\d{4})/, '($1) $2-$3');
    } else if (value.length > 2) {
        value = value.replace(/^(\d{2})(\d+)/, '($1) $2');
    } else if (value.length > 0) {
        value = value.replace(/^(\d+)/, '($1');
    }
    
    e.target.value = value;
});

// --- 3. Busca de CEP (ViaCEP) ---

searchCepBtn.addEventListener('click', buscarCep);

async function buscarCep() {
    const cep = cepInput.value.replace(/\D/g, '');
    
    if (cep.length !== 8) {
        showMessage('CEP inválido. Digite um CEP com 8 dígitos.', 'error');
        return;
    }
    
    showMessage('Buscando CEP...', 'info');
    
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

        if (!response.ok) {
            throw new Error(`Erro na requisição da API ViaCEP: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.erro) {
            showMessage('CEP não encontrado.', 'error');
            // Limpa os campos após erro
            logradouroInput.value = '';
            bairroInput.value = '';
            cidadeInput.value = '';
            estadoInput.value = '';
            return;
        }
        
        // Preenche campos
        logradouroInput.value = data.logradouro || '';
        bairroInput.value = data.bairro || '';
        cidadeInput.value = data.localidade || ''; 
        estadoInput.value = data.uf || '';
        
        showMessage('Endereço encontrado com sucesso!', 'success');
        
    } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        showMessage('Erro ao buscar CEP. Tente novamente.', 'error');
    }
}

// --- 4. Cadastro de Cliente ---

clientForm.addEventListener('submit', function(e) {
    e.preventDefault(); 
    
    // Simples validação para garantir que a cidade e estado foram preenchidos
    if (!cidadeInput.value.trim() || !estadoInput.value.trim()) {
        showMessage('Por favor, preencha a Cidade e Estado (ou use a Busca de CEP).', 'error');
        return;
    }

    const client = {
        id: Date.now(),
        nome: document.getElementById('nome').value.trim(),
        email: document.getElementById('email').value.trim(),
        telefone: document.getElementById('telefone').value.trim(),
        cep: cepInput.value.trim(),
        logradouro: logradouroInput.value.trim(),
        bairro: bairroInput.value.trim(),
        cidade: cidadeInput.value.trim(),
        estado: estadoInput.value.trim()
    };
    
    saveClient(client);
    showMessage('Cliente cadastrado com sucesso!', 'success');
    clientForm.reset();
    
    loadClients(); 
    showWeather(client.cidade, client.estado); 
});

// --- 5. Funções de LocalStorage ---

function saveClient(client) {
    let clients = JSON.parse(localStorage.getItem('clients')) || [];
    clients.push(client);
    localStorage.setItem('clients', JSON.stringify(clients));
}

function loadClients() {
    const clients = JSON.parse(localStorage.getItem('clients')) || [];
    clientList.innerHTML = '';
    
    if (clients.length === 0) {
        clientList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>Nenhum cliente cadastrado ainda</p>
            </div>
        `;
        return;
    }
    
    clients.forEach(client => {
        const clientItem = document.createElement('div');
        clientItem.className = 'client-item';
        clientItem.innerHTML = `
            <h3>${client.nome}</h3>
            <p><i class="fas fa-envelope"></i> ${client.email}</p>
            <p><i class="fas fa-phone"></i> ${client.telefone}</p>
            <p><i class="fas fa-map-marker-alt"></i> ${client.logradouro}, ${client.bairro}, ${client.cidade} - ${client.estado}</p>
            <button onclick="showWeather('${client.cidade}', '${client.estado}')" class="secondary" style="margin-top: 10px; width: auto;">
                <i class="fas fa-cloud-sun"></i> Ver Clima
            </button>
        `;
        clientList.appendChild(clientItem);
    });
}

// --- 6. Funções de Clima (Mock) ---

function showWeather(cidade, estado) {
    weatherInfo.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <p>Carregando informações do clima de ${cidade}...</p>
        </div>
    `;
    
    // Simula a busca de clima com um delay (1.5 segundos)
    setTimeout(() => {
        const tempBase = Math.floor(Math.random() * 35) + 5; 
        
        // Dados mockados (simulados)
        const mockWeatherData = {
            name: cidade,
            sys: { country: 'BR' },
            main: {
                temp: tempBase + (Math.random() * 5 - 2.5), 
                feels_like: tempBase + (Math.random() * 5 - 1.5),
                humidity: Math.floor(Math.random() * 50) + 30
            },
            weather: [{ 
                description: ['Ensolarado', 'Parcialmente Nublado', 'Nublado', 'Chuvoso', 'Tempestade'][Math.floor(Math.random() * 5)],
                icon: '01d' 
            }],
            wind: { speed: (Math.random() * 15).toFixed(1) },
            timezone: -3 * 3600 // Exemplo de fuso horário de -3 horas (padrão Brasil)
        };
        
        displayWeather(mockWeatherData);
    }, 1500);
}

function displayWeather(data) {
    const temp = Math.round(data.main.temp);
    let tempClass = '';
    
    if (temp < 15) {
        tempClass = 'temp-cold';
    } else if (temp <= 30) {
        tempClass = 'temp-moderate';
    } else {
        tempClass = 'temp-hot';
    }
    
    
    const timezoneOffsetMs = data.timezone * 1000;
    const localTime = new Date(Date.now() + timezoneOffsetMs); 
    const timeString = localTime.toLocaleTimeString('pt-BR', { timeZone: 'UTC' }); 
    

    let weatherIcon = 'fa-sun';
    // Lógica para mudar o ícone com base na descrição mockada
    if (data.weather[0].description.toLowerCase().includes('chuva')) weatherIcon = 'fa-cloud-showers-heavy';
    else if (data.weather[0].description.toLowerCase().includes('nublado')) weatherIcon = 'fa-cloud';
    else if (temp < 10) weatherIcon = 'fa-snowflake';
    else if (temp > 30) weatherIcon = 'fa-temperature-high';
    
    weatherInfo.innerHTML = `
        <div class="city-name">${data.name}, ${data.sys.country}</div>
        <div class="weather-icon">
            <i class="fas ${weatherIcon}"></i>
        </div>
        <div class="temperature ${tempClass}">${temp}°C</div>
        <div class="weather-condition">${data.weather[0].description}</div>
        <div class="local-time">
            <i class="fas fa-clock"></i> Hora Local (Mock): **${timeString}**
        </div>
        <div class="weather-details">
            <div class="weather-item">
                <p><i class="fas fa-temperature-low"></i> Sensação Térmica</p>
                <span>${Math.round(data.main.feels_like)}°C</span>
            </div>
            <div class="weather-item">
                <p><i class="fas fa-tint"></i> Umidade</p>
                <span>${data.main.humidity}%</span>
            </div>
            <div class="weather-item">
                <p><i class="fas fa-wind"></i> Vento</p>
                <span>${data.wind.speed} m/s</span>
            </div>
            <div class="weather-item">
                <p><i class="fas fa-map-pin"></i> Localização</p>
                <span>${data.name}</span>
            </div>
        </div>
    `;
}

/**
 * Exibe o estado inicial (vazio) do painel de clima.
 */
function showEmptyWeatherState() {
     weatherInfo.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-cloud"></i>
            <p>Cadastre um cliente para ver o clima da sua cidade</p>
        </div>
    `;
}

// --- 7. Função de Mensagens (Feedback para o Usuário) ---

function showMessage(message, type) {
    formMessage.textContent = message;
    // Remove todas as classes de tipo e adiciona a nova
    formMessage.className = `message ${type}`; 
    formMessage.classList.remove('hidden');
    
    setTimeout(() => {
        formMessage.classList.add('hidden');
    }, 5000);
}