/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  MicOff, 
  Cloud, 
  Thermometer, 
  Wind, 
  Droplets, 
  Gauge, 
  MapPin, 
  Volume2, 
  AlertCircle,
  Loader2,
  Sun,
  CloudRain,
  CloudLightning,
  Snowflake,
  CloudFog,
  Sunrise,
  Sunset,
  Eye,
  Umbrella,
  Navigation,
  Zap,
  Waves,
  Wind as AirIcon,
  Activity,
  Clock
} from 'lucide-react';

// --- Types ---

type Language = 'ru' | 'en' | 'zh' | 'es' | 'pt';

interface TranslationSet {
  name: string;
  code: string;
  ui: Record<string, string>;
  weather: Record<number, string>;
  aqi: Record<string, string>;
  conversation: Record<string, string[]>;
  patterns: { key: string; regex: RegExp }[];
}

const TRANSLATIONS: Record<Language, TranslationSet> = {
  ru: {
    name: 'Русский',
    code: 'ru-RU',
    ui: {
      title: 'WeatherVoice Pro',
      subtitle: 'Продвинутый Метео-Ассистент',
      listening: 'Слушаю',
      analyzing: 'Анализ',
      speaking: 'Говорю',
      searchPlaceholder: 'Или введите город...',
      statusIdle: 'Готов к работе',
      statusListening: 'Я вас слушаю',
      statusProcessing: 'Обработка данных...',
      statusSpeaking: 'Озвучиваю отчет',
      callToAction: 'Назовите населенный пункт',
      feelsLike: 'Ощущается',
      precip: 'Осадки',
      uvIndex: 'UV Индекс',
      clouds: 'Облачность',
      airQuality: 'Качество воздуха',
      wind: 'Ветер',
      visibility: 'Видимость',
      pressure: 'Давление',
      humidity: 'Влажность',
      sunrise: 'Восход',
      sunset: 'Закат',
      updatedAt: 'Обновлено',
      forecastTitle: 'Прогноз на 5 дней',
      errorNotFound: 'Населенный пункт не найден.',
      errorDenied: 'Доступ к микрофону запрещен.',
      errorSupport: 'Ваш браузер не поддерживает распознавание речи.',
      unitWind: 'м/с',
      unitVis: 'км',
      unitPress: 'мм рт. ст.',
      tomorrow: 'Завтра',
      syncing: 'Синхронизация потоков данных',
      connecting: 'Подключение к глобальной метеосети...',
      standby: 'Система в режиме ожидания',
      standbyDesc: 'Произнесите название города, чтобы активировать детализированное сканирование погодных условий',
      max: 'Макс',
      min: 'Мин',
      aqiIndex: 'Индекс AQI',
      pm25: 'PM 2.5',
      pm10: 'PM 10',
      no2: 'NO₂',
      voiceReportStart: 'В городе {city} сейчас {desc}. Температура {temp} градусов.',
      voiceAir: 'Качество воздуха {label}.',
      voiceDetails: 'Максимальная температура сегодня {max}, минимальная {min}. Вероятность осадков {prob} процентов.',
      voiceForecast: 'Прогноз на завтра: {desc}, до {temp} градусов.'
    },
    weather: {
      0: 'Ясно', 1: 'Преимущественно ясно', 2: 'Переменная облачность', 3: 'Пасмурно',
      45: 'Туман', 48: 'Иней', 51: 'Легкая морось', 53: 'Морось', 55: 'Сильная морось',
      61: 'Небольшой дождь', 63: 'Дождь', 65: 'Сильный дождь', 71: 'Небольшой снег',
      73: 'Снег', 75: 'Сильный снег', 80: 'Ливень', 81: 'Сильный ливень',
      82: 'Экстремальный ливень', 95: 'Гроза'
    },
    aqi: { excellent: 'Отлично', moderate: 'Средне', unhealthy: 'Вредно', hazardous: 'Опасно' },
    conversation: {
      greetings: ["Привет! Я твой метео-ассистент.", "Здравствуйте! Чем могу помочь?"],
      identity: ["Я — WeatherVoice Pro, твоя метеостанция.", "Меня зовут WeatherVoice."],
      jokes: ["Почему метеорологи спокойные? Потому что любая буря закончится!"]
    },
    patterns: [
      { key: 'greetings', regex: /привет|здравствуй|хай/ },
      { key: 'identity', regex: /кто ты|как тебя зовут/ },
      { key: 'jokes', regex: /шутка|анекдот/ }
    ]
  },
  en: {
    name: 'English',
    code: 'en-US',
    ui: {
      title: 'WeatherVoice Pro',
      subtitle: 'Advanced Weather Assistant',
      listening: 'Listening',
      analyzing: 'Analyzing',
      speaking: 'Speaking',
      searchPlaceholder: 'Or type a city...',
      statusIdle: 'Ready to work',
      statusListening: 'I am listening',
      statusProcessing: 'Processing data...',
      statusSpeaking: 'Speaking report',
      callToAction: 'Say a city name',
      feelsLike: 'Feels like',
      precip: 'Precipitation',
      uvIndex: 'UV Index',
      clouds: 'Cloud cover',
      airQuality: 'Air Quality',
      wind: 'Wind',
      visibility: 'Visibility',
      pressure: 'Pressure',
      humidity: 'Humidity',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      updatedAt: 'Updated',
      forecastTitle: '5-Day Forecast',
      errorNotFound: 'City not found.',
      errorDenied: 'Microphone access denied.',
      errorSupport: 'Speech recognition not supported.',
      unitWind: 'm/s',
      unitVis: 'km',
      unitPress: 'mmHg',
      tomorrow: 'Tomorrow',
      syncing: 'Synchronizing data streams',
      connecting: 'Connecting to global weather network...',
      standby: 'System on standby',
      standbyDesc: 'Say a city name to activate detailed weather scanning',
      max: 'Max',
      min: 'Min',
      aqiIndex: 'AQI Index',
      pm25: 'PM 2.5',
      pm10: 'PM 10',
      no2: 'NO₂',
      voiceReportStart: 'In {city} it is currently {desc}. Temperature is {temp} degrees.',
      voiceAir: 'Air quality is {label}.',
      voiceDetails: 'Today\'s high is {max}, low is {min}. Precipitation probability is {prob} percent.',
      voiceForecast: 'Tomorrow\'s forecast: {desc}, up to {temp} degrees.'
    },
    weather: {
      0: 'Clear', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
      45: 'Fog', 48: 'Frost', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
      61: 'Slight rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Slight snow',
      73: 'Snow', 75: 'Heavy snow', 80: 'Showers', 81: 'Heavy showers',
      82: 'Extreme showers', 95: 'Thunderstorm'
    },
    aqi: { excellent: 'Excellent', moderate: 'Moderate', unhealthy: 'Unhealthy', hazardous: 'Hazardous' },
    conversation: {
      greetings: ["Hello! I am your weather assistant.", "Hi there! How can I help?"],
      identity: ["I am WeatherVoice Pro.", "My name is WeatherVoice."],
      jokes: ["Why do meteorologists always stay calm? Because they know every storm will pass!"]
    },
    patterns: [
      { key: 'greetings', regex: /hello|hi|hey/ },
      { key: 'identity', regex: /who are you|your name/ },
      { key: 'jokes', regex: /joke|funny/ }
    ]
  },
  zh: {
    name: '中文',
    code: 'zh-CN',
    ui: {
      title: 'WeatherVoice Pro',
      subtitle: '高级气象助手',
      listening: '正在倾听',
      analyzing: '正在分析',
      speaking: '正在播报',
      searchPlaceholder: '或输入城市...',
      statusIdle: '准备就绪',
      statusListening: '我正在听',
      statusProcessing: '正在处理数据...',
      statusSpeaking: '正在播报报告',
      callToAction: '请说出城市名称',
      feelsLike: '体感温度',
      precip: '降水量',
      uvIndex: '紫外线指数',
      clouds: '云量',
      airQuality: '空气质量',
      wind: '风速',
      visibility: '能见度',
      pressure: '气压',
      humidity: '湿度',
      sunrise: '日出',
      sunset: '日落',
      updatedAt: '更新于',
      forecastTitle: '5日天气预报',
      errorNotFound: '未找到该城市。',
      errorDenied: '麦克风权限被拒绝。',
      errorSupport: '浏览器不支持语音识别。',
      unitWind: '米/秒',
      unitVis: '公里',
      unitPress: '毫米汞柱',
      tomorrow: '明天',
      syncing: '正在同步数据流',
      connecting: '正在连接全球气象网络...',
      standby: '系统待命',
      standbyDesc: '说出城市名称以激活详细的天气扫描',
      max: '最高',
      min: '最低',
      aqiIndex: 'AQI 指数',
      pm25: 'PM 2.5',
      pm10: 'PM 10',
      no2: '二氧化氮',
      voiceReportStart: '{city}目前天气{desc}。温度为{temp}度。',
      voiceAir: '空气质量{label}。',
      voiceDetails: '今日最高气温{max}度，最低{min}度。降水概率为百分之{prob}。',
      voiceForecast: '明日预报：{desc}，最高{temp}度。'
    },
    weather: {
      0: '晴朗', 1: '大部晴朗', 2: '多云', 3: '阴天',
      45: '雾', 48: '霜', 51: '微雨', 53: '小雨', 55: '大雨',
      61: '小雨', 63: '中雨', 65: '大雨', 71: '小雪',
      73: '中雪', 75: '大雪', 80: '阵雨', 81: '强阵雨',
      82: '极端阵雨', 95: '雷阵雨'
    },
    aqi: { excellent: '优', moderate: '良', unhealthy: '轻度污染', hazardous: '重度污染' },
    conversation: {
      greetings: ["你好！我是你的气象助手。", "您好！有什么我可以帮您的吗？"],
      identity: ["我是 WeatherVoice Pro。", "我叫 WeatherVoice。"],
      jokes: ["为什么气象学家总是很冷静？因为他们知道每场风暴都会过去！"]
    },
    patterns: [
      { key: 'greetings', regex: /你好|您好/ },
      { key: 'identity', regex: /你是谁|你的名字/ },
      { key: 'jokes', regex: /笑话|讲个笑话/ }
    ]
  },
  es: {
    name: 'Español',
    code: 'es-ES',
    ui: {
      title: 'WeatherVoice Pro',
      subtitle: 'Asistente Meteorológico Avanzado',
      listening: 'Escuchando',
      analyzing: 'Analizando',
      speaking: 'Hablando',
      searchPlaceholder: 'O escribe una ciudad...',
      statusIdle: 'Listo para trabajar',
      statusListening: 'Te escucho',
      statusProcessing: 'Procesando datos...',
      statusSpeaking: 'Locución del informe',
      callToAction: 'Di el nombre de una ciudad',
      feelsLike: 'Sensación',
      precip: 'Precipitación',
      uvIndex: 'Índice UV',
      clouds: 'Nubosidad',
      airQuality: 'Calidad del aire',
      wind: 'Viento',
      visibility: 'Visibilidad',
      pressure: 'Presión',
      humidity: 'Humedad',
      sunrise: 'Amanecer',
      sunset: 'Atardecer',
      updatedAt: 'Actualizado',
      forecastTitle: 'Pronóstico de 5 días',
      errorNotFound: 'Ciudad no encontrada.',
      errorDenied: 'Acceso al micrófono denegado.',
      errorSupport: 'El navegador no soporta reconocimiento de voz.',
      unitWind: 'm/s',
      unitVis: 'km',
      unitPress: 'mmHg',
      tomorrow: 'Mañana',
      syncing: 'Sincronizando flujos de datos',
      connecting: 'Conectando con la red meteorológica global...',
      standby: 'Sistema en espera',
      standbyDesc: 'Diga el nombre de una ciudad para activar el escaneo meteorológico detallado',
      max: 'Máx',
      min: 'Mín',
      aqiIndex: 'Índice AQI',
      pm25: 'PM 2.5',
      pm10: 'PM 10',
      no2: 'NO₂',
      voiceReportStart: 'En {city} ahora está {desc}. La temperatura es de {temp} grados.',
      voiceAir: 'La calidad del aire es {label}.',
      voiceDetails: 'La máxima hoy es {max}, la mínima {min}. Probabilidad de lluvia {prob} por ciento.',
      voiceForecast: 'Pronóstico para mañana: {desc}, hasta {temp} grados.'
    },
    weather: {
      0: 'Despejado', 1: 'Mayormente despejado', 2: 'Parcialmente nublado', 3: 'Nublado',
      45: 'Niebla', 48: 'Escarcha', 51: 'Llovizna ligera', 53: 'Llovizna', 55: 'Llovizna intensa',
      61: 'Lluvia ligera', 63: 'Lluvia', 65: 'Lluvia fuerte', 71: 'Nieve ligera',
      73: 'Nieve', 75: 'Nieve fuerte', 80: 'Chubascos', 81: 'Chubascos fuertes',
      82: 'Chubascos extremos', 95: 'Tormenta'
    },
    aqi: { excellent: 'Excelente', moderate: 'Moderada', unhealthy: 'Insalubre', hazardous: 'Peligrosa' },
    conversation: {
      greetings: ["¡Hola! Soy tu asistente del tiempo.", "¡Hola! ¿En qué puedo ayudarte?"],
      identity: ["Soy WeatherVoice Pro.", "Me llamo WeatherVoice."],
      jokes: ["¿Por qué los meteorólogos siempre están tranquilos? ¡Porque saben que toda tormenta pasa!"]
    },
    patterns: [
      { key: 'greetings', regex: /hola|buenos días/ },
      { key: 'identity', regex: /quién eres|tu nombre/ },
      { key: 'jokes', regex: /chiste|broma/ }
    ]
  },
  pt: {
    name: 'Português',
    code: 'pt-PT',
    ui: {
      title: 'WeatherVoice Pro',
      subtitle: 'Assistente Meteorológico Avançado',
      listening: 'Ouvindo',
      analyzing: 'Analisando',
      speaking: 'Falando',
      searchPlaceholder: 'Ou digite uma cidade...',
      statusIdle: 'Pronto para trabalhar',
      statusListening: 'Estou ouvindo',
      statusProcessing: 'Processando dados...',
      statusSpeaking: 'Falando o relatório',
      callToAction: 'Diga o nome de uma cidade',
      feelsLike: 'Sensação',
      precip: 'Precipitação',
      uvIndex: 'Índice UV',
      clouds: 'Nuvens',
      airQuality: 'Qualidade do ar',
      wind: 'Vento',
      visibility: 'Visibilidade',
      pressure: 'Pressão',
      humidity: 'Umidade',
      sunrise: 'Nascer do sol',
      sunset: 'Pôr do sol',
      updatedAt: 'Atualizado',
      forecastTitle: 'Previsão de 5 dias',
      errorNotFound: 'Cidade não encontrada.',
      errorDenied: 'Acesso ao microfone negado.',
      errorSupport: 'O navegador não suporta reconhecimento de voz.',
      unitWind: 'm/s',
      unitVis: 'km',
      unitPress: 'mmHg',
      tomorrow: 'Amanhã',
      syncing: 'Sincronizando fluxos de dados',
      connecting: 'Conectando à rede meteorológica global...',
      standby: 'Sistema em espera',
      standbyDesc: 'Diga o nome de uma cidade para ativar o rastreamento meteorológico detalhado',
      max: 'Máx',
      min: 'Mín',
      aqiIndex: 'Índice AQI',
      pm25: 'PM 2.5',
      pm10: 'PM 10',
      no2: 'NO₂',
      voiceReportStart: 'Em {city} está agora {desc}. A temperatura é de {temp} graus.',
      voiceAir: 'A qualidade do ar está {label}.',
      voiceDetails: 'A máxima hoje é {max}, a mínima {min}. Probabilidade de chuva {prob} por cento.',
      voiceForecast: 'Previsão para amanhã: {desc}, até {temp} graus.'
    },
    weather: {
      0: 'Céu limpo', 1: 'Principalmente limpo', 2: 'Parcialmente nublado', 3: 'Encoberto',
      45: 'Nevoeiro', 48: 'Geada', 51: 'Chuvisco leve', 53: 'Chuvisco', 55: 'Chuvisco intenso',
      61: 'Chuva leve', 63: 'Chuva', 65: 'Chuva forte', 71: 'Neve leve',
      73: 'Neve', 75: 'Neve forte', 80: 'Aguaceiros', 81: 'Aguaceiros fortes',
      82: 'Aguaceiros extremos', 95: 'Trovoada'
    },
    aqi: { excellent: 'Excelente', moderate: 'Moderada', unhealthy: 'Insalubre', hazardous: 'Perigosa' },
    conversation: {
      greetings: ["Olá! Sou seu assistente do tempo.", "Oi! Como posso ajudar?"],
      identity: ["Eu sou o WeatherVoice Pro.", "Meu nome é WeatherVoice."],
      jokes: ["Por que os meteorologistas estão sempre calmos? Porque sabem que toda tempestade passa!"]
    },
    patterns: [
      { key: 'greetings', regex: /olá|oi|bom dia/ },
      { key: 'identity', regex: /quem é você|seu nome/ },
      { key: 'jokes', regex: /piada|engraçado/ }
    ]
  }
};

interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
  code: number;
}

interface WeatherData {
  city: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  description: string;
  conditionCode: number;
  uvIndex: number;
  visibility: number;
  precipitation: number;
  precipProb: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  isDay: boolean;
  cloudCover: number;
  airQuality: {
    aqi: number;
    pm25: number;
    pm10: number;
    no2: number;
  };
  forecast: ForecastDay[];
  updatedAt: string;
}

// --- Constants ---

const WEATHER_CODES: Record<number, { icon: any; color: string }> = {
  0: { icon: Sun, color: 'text-yellow-400' },
  1: { icon: Sun, color: 'text-yellow-200' },
  2: { icon: Cloud, color: 'text-blue-200' },
  3: { icon: Cloud, color: 'text-slate-400' },
  45: { icon: CloudFog, color: 'text-slate-300' },
  48: { icon: CloudFog, color: 'text-slate-200' },
  51: { icon: CloudRain, color: 'text-blue-300' },
  53: { icon: CloudRain, color: 'text-blue-400' },
  55: { icon: CloudRain, color: 'text-blue-500' },
  61: { icon: CloudRain, color: 'text-blue-400' },
  63: { icon: CloudRain, color: 'text-blue-600' },
  65: { icon: CloudRain, color: 'text-blue-700' },
  71: { icon: Snowflake, color: 'text-white' },
  73: { icon: Snowflake, color: 'text-slate-100' },
  75: { icon: Snowflake, color: 'text-slate-200' },
  80: { icon: CloudRain, color: 'text-blue-500' },
  81: { icon: CloudRain, color: 'text-blue-600' },
  82: { icon: CloudRain, color: 'text-blue-800' },
  95: { icon: CloudLightning, color: 'text-purple-400' },
};

const getAQIDescription = (aqi: number, lang: Language = 'ru') => {
  const t = TRANSLATIONS[lang].aqi;
  if (aqi <= 50) return { label: t.excellent, color: 'text-emerald-400' };
  if (aqi <= 100) return { label: t.moderate, color: 'text-yellow-400' };
  if (aqi <= 150) return { label: t.unhealthy, color: 'text-orange-400' };
  return { label: t.hazardous, color: 'text-red-400' };
};

// --- Helper Functions ---

const speak = (text: string, langCode: string = 'ru-RU', onStart?: () => void, onEnd?: () => void) => {
  if (!window.speechSynthesis) return;
  
  // Create a keep-alive interval for Chrome which cuts off speech after 15 seconds
  let keepAliveInterval: any;
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode;
  utterance.rate = 1.0;
  
  utterance.onstart = () => {
    if (onStart) onStart();
    keepAliveInterval = setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 14000);
  };
  
  utterance.onend = () => {
    if (onEnd) onEnd();
    clearInterval(keepAliveInterval);
  };

  utterance.onerror = () => {
    clearInterval(keepAliveInterval);
    if (onEnd) onEnd();
  };
  
  window.speechSynthesis.speak(utterance);
};

const formatTime = (isoString: string, langCode: string = 'ru-RU') => {
  return new Date(isoString).toLocaleTimeString(langCode, { hour: '2-digit', minute: '2-digit' });
};

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const t = TRANSLATIONS[lang];

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'listening' | 'processing' | 'speaking'>('idle');
  const [speechText, setSpeechText] = useState('');
  const [activeSection, setActiveSection] = useState<'hero' | 'air' | 'details' | 'forecast' | 'all'>('all');
  const [volume, setVolume] = useState(0);

  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const weatherRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);
  const isListeningRef = useRef(false);
  const handleVoiceCommandRef = useRef<(phrase: string) => void>(() => {});

  // --- Lifecycle ---
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // --- Auto-scroll logic ---
  useEffect(() => {
    if (weather && !loading) {
      const element = document.getElementById(`section-${activeSection}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        weatherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [weather, loading, activeSection]);

  useEffect(() => {
    if (status === 'speaking') {
      // The sequence is now handled by the speakChunks function
    } else {
      setActiveSection('all');
    }
  }, [status]);

  // --- Speech Recognition Setup ---

  const startAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      analyser.fftSize = 256;
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const updateVolume = () => {
        if (!isListeningRef.current) return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        setVolume(average);
        requestAnimationFrame(updateVolume);
      };
      updateVolume();
    } catch (err) {
      // Silent audio error
    }
  };

  const startRecognition = useCallback(() => {
    if (recognitionRef.current) {
      try {
        isListeningRef.current = true;
        setIsListening(true);
        setStatus('listening');
        recognitionRef.current.start();
        startAudioAnalysis();
      } catch (e) {
        console.error('Recognition start error', e);
      }
    }
  }, []);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      isListeningRef.current = false;
      setIsListening(false);
      setStatus('idle');
      setVolume(0);
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error('Recognition stop error', e);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    }
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError('Ваш браузер не поддерживает распознавание речи.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false; // Switch to false for better compatibility
    recognition.interimResults = true;
    recognition.lang = t.code;
    
    recognition.onstart = () => {
      // Recognition started
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
          handleVoiceCommandRef.current(transcript.toLowerCase().trim());
        } else {
          interimTranscript += transcript;
        }
      }
      
      setTranscript(finalTranscript || interimTranscript);
      if (finalTranscript) {
        setTimeout(() => setTranscript(''), 3000);
      }
    };

    recognition.onend = () => {
      if (isMounted.current && isListeningRef.current) {
        setTimeout(() => {
          try {
            if (isListeningRef.current) {
              recognition.start();
            }
          } catch (e) {}
        }, 300);
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        // Ignore no-speech, it will restart in onend
        return;
      }
      if (event.error === 'not-allowed') {
        setError('Доступ к микрофону запрещен.');
        isListeningRef.current = false;
        setIsListening(false);
        setStatus('idle');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [t.code]); // Restart when language changes

  // --- Weather Logic ---

  const fetchWeather = async (city: string) => {
    setLoading(true);
    setError(null);
    setStatus('processing');

    try {
      // 1. Geocoding
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`);
      const geoData = await geoRes.json();

      if (!geoData || geoData.length === 0) {
        throw new Error('Населенный пункт не найден.');
      }

      const { lat, lon, display_name } = geoData[0];
      const cityName = display_name.split(',')[0];

      // 2. Weather & Air Quality (Parallel)
      const [weatherRes, airRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,uv_index,visibility&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm10,pm2_5,nitrogen_dioxide`)
      ]);

      const weatherData = await weatherRes.json();
      const airData = await airRes.json();

      if (!weatherData.current) {
        throw new Error('Не удалось получить данные о погоде.');
      }

      const current = weatherData.current;
      const daily = weatherData.daily;
      const code = current.weather_code;
      const conditionLabel = t.weather[code] || t.weather[0];
      const conditionIcon = WEATHER_CODES[code]?.icon || Cloud;
      const weatherColor = WEATHER_CODES[code]?.color || 'text-slate-400';

      const forecast: ForecastDay[] = daily.time.slice(1, 6).map((date: string, index: number) => ({
        date,
        tempMax: Math.round(daily.temperature_2m_max[index + 1]),
        tempMin: Math.round(daily.temperature_2m_min[index + 1]),
        code: daily.weather_code[index + 1]
      }));

      const newWeather: WeatherData = {
        city: cityName,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        pressure: Math.round(current.pressure_msl * 0.750062),
        windSpeed: Math.round(current.wind_speed_10m),
        windDirection: current.wind_direction_10m,
        description: conditionLabel,
        conditionCode: code,
        uvIndex: current.uv_index,
        visibility: Math.round(current.visibility / 1000),
        precipitation: current.precipitation,
        precipProb: daily.precipitation_probability_max[0],
        tempMax: Math.round(daily.temperature_2m_max[0]),
        tempMin: Math.round(daily.temperature_2m_min[0]),
        sunrise: daily.sunrise[0],
        sunset: daily.sunset[0],
        isDay: current.is_day === 1,
        cloudCover: current.cloud_cover,
        airQuality: {
          aqi: airData.current?.european_aqi || 0,
          pm25: airData.current?.pm2_5 || 0,
          pm10: airData.current?.pm10 || 0,
          no2: airData.current?.nitrogen_dioxide || 0
        },
        forecast,
        updatedAt: new Date().toLocaleTimeString(t.code, { hour: '2-digit', minute: '2-digit' })
      };

      setWeather(newWeather);
      
      // 3. Synchronized Voice Output
      const aqiInfo = getAQIDescription(newWeather.airQuality.aqi, lang);
      
      const voiceReportStart = t.ui.voiceReportStart
        .replace('{city}', newWeather.city)
        .replace('{desc}', newWeather.description)
        .replace('{temp}', newWeather.temp.toString());
      
      const voiceAir = t.ui.voiceAir.replace('{label}', aqiInfo.label);
      
      const voiceDetails = t.ui.voiceDetails
        .replace('{max}', newWeather.tempMax.toString())
        .replace('{min}', newWeather.tempMin.toString())
        .replace('{prob}', newWeather.precipProb.toString());
      
      const voiceForecast = t.ui.voiceForecast
        .replace('{desc}', t.weather[newWeather.forecast[0].code] || t.weather[0])
        .replace('{temp}', newWeather.forecast[0].tempMax.toString());

      const chunks = [
        { text: voiceReportStart, section: 'hero' },
        { text: voiceAir, section: 'air' },
        { text: voiceDetails, section: 'hero' },
        { text: voiceForecast, section: 'forecast' }
      ];

      setStatus('speaking');
      window.speechSynthesis.cancel();
      setSpeechText(voiceReportStart + ' ' + voiceAir + ' ' + voiceDetails + ' ' + voiceForecast);

      chunks.forEach((chunk, index) => {
        speak(
          chunk.text, 
          t.code,
          () => {
            if (isMounted.current) setActiveSection(chunk.section as any);
          },
          () => {
            if (index === chunks.length - 1) {
              setTimeout(() => {
                if (isMounted.current) {
                  setStatus('listening');
                  setSpeechText('');
                  setActiveSection('all');
                }
              }, 1000);
            }
          }
        );
      });

    } catch (err: any) {
      // Silent error for voice commands as requested
      console.error('Weather fetch error:', err.message);
      setStatus('listening');
    } finally {
      setLoading(false);
    }
  };

  const handleConversation = (phrase: string): boolean => {
    const lowerPhrase = phrase.toLowerCase();
    const responses = t.conversation;
    const patterns = t.patterns;

    for (const pattern of patterns) {
      if (pattern.regex.test(lowerPhrase)) {
        const options = (responses as any)[pattern.key];
        const randomResponse = options[Math.floor(Math.random() * options.length)];
        setStatus('speaking');
        speak(randomResponse, t.code);
        setTimeout(() => setStatus('listening'), 5000);
        return true;
      }
    }

    return false;
  };

  const handleVoiceCommand = useCallback((phrase: string) => {
    // First, check if it's a conversational command
    if (handleConversation(phrase)) return;

    // Otherwise, treat as a weather query
    const triggers = [
      'погода', 'в', 'городе', 'скажи', 'какая', 'найди', 'информация', 'о', 'покажи', 'прогноз', 'для',
      'weather', 'in', 'city', 'tell', 'what', 'find', 'info', 'show', 'forecast',
      '天气', '在', '城市', '告诉', '什么', '找', '信息', '显示', '预报',
      'clima', 'en', 'ciudad', 'dime', 'qué', 'buscar', 'información', 'mostrar', 'pronóstico',
      'tempo', 'em', 'cidade', 'diga', 'qual', 'encontrar', 'informação', 'mostrar', 'previsão'
    ];
    let city = phrase;
    triggers.forEach(t => {
      const regex = new RegExp(`\\b${t}\\b`, 'gi');
      city = city.replace(regex, '');
    });
    
    city = city.trim();
    
    if (city.length > 2) {
      fetchWeather(city);
    }
  }, []);

  useEffect(() => {
    handleVoiceCommandRef.current = handleVoiceCommand;
  }, [handleVoiceCommand]);

  const toggleListening = () => {
    // Warm-up/Unlock speech synthesis for mobile devices on user gesture
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      window.speechSynthesis.speak(silent);
    }

    if (isListening) {
      stopRecognition();
    } else {
      startRecognition();
    }
  };

  const WeatherIcon = weather ? (WEATHER_CODES[weather.conditionCode]?.icon || Cloud) : Cloud;
  const weatherColor = weather ? (WEATHER_CODES[weather.conditionCode]?.color || 'text-slate-400') : 'text-slate-400';

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-slate-950 text-slate-50 selection:bg-blue-500/30 overflow-x-hidden">
      
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] rounded-full blur-[140px] opacity-20 transition-all duration-1000 ${
          status === 'listening' ? 'bg-blue-600 scale-110' : 
          status === 'processing' ? 'bg-indigo-600 scale-100' : 
          status === 'speaking' ? 'bg-emerald-600 scale-110' : 'bg-slate-800 scale-90'
        }`} />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-slate-950 to-transparent" />
      </div>

      <div className="w-full max-w-6xl z-10 flex flex-col items-center">
        
        {/* Header Section */}
        <header className="w-full flex flex-col md:flex-row items-center justify-between mb-16 gap-8">
          <div className="text-center md:text-left">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4 justify-center md:justify-start mb-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-blue-900/40">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-display font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">{t.ui.title}</h1>
            </motion.div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-slate-500 text-xs font-bold uppercase tracking-[0.3em]"
            >
              {t.ui.subtitle}
            </motion.p>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex bg-slate-900/60 p-1 rounded-2xl border border-white/5">
              {(Object.keys(TRANSLATIONS) as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all ${
                    lang === l ? 'bg-blue-500 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-slate-900/40 backdrop-blur-2xl border border-white/5 p-1.5 rounded-[1.5rem] shadow-inner">
              <StatusPill active={status === 'listening'} color="bg-blue-500" label={t.ui.listening} />
              <StatusPill active={status === 'processing'} color="bg-indigo-500" label={t.ui.analyzing} />
              <StatusPill active={status === 'speaking'} color="bg-emerald-500" label={t.ui.speaking} />
            </div>
          </div>
        </header>

        {/* Main Interaction Area */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Control & Transcript */}
          <div className="lg:col-span-4 flex flex-col items-center space-y-10">
            <div className="relative group">
              <AnimatePresence>
                {isListening && (
                  <div className="absolute inset-0 -m-12 flex items-center justify-center">
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                        className="absolute w-full h-full border border-blue-500/30 rounded-full"
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.05, rotate: isListening ? 0 : 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleListening}
                className={`relative z-20 w-40 h-40 rounded-[3rem] flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.5)] transition-all duration-700 ${
                  isListening 
                    ? 'bg-blue-600 shadow-blue-500/20' 
                    : 'bg-slate-900 border border-white/5 hover:bg-slate-800'
                }`}
              >
                <div className={`absolute inset-0 rounded-[3rem] transition-opacity duration-700 ${isListening ? 'opacity-100' : 'opacity-0'} bg-gradient-to-br from-blue-400/20 to-transparent`} />
                {isListening ? (
                  <div className="flex items-center gap-1">
                    {[...Array(4)].map((_, i) => (
                      <motion.div
                        key={i}
                        animate={{ height: [12, 32, 12] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                        className="w-1.5 bg-white rounded-full"
                      />
                    ))}
                  </div>
                ) : (
                  <MicOff className="w-14 h-14 text-slate-600 group-hover:text-slate-400 transition-colors" />
                )}
              </motion.button>
              
              {/* Volume Meter */}
              <AnimatePresence>
                {isListening && (
                  <motion.div 
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-4 left-0 right-0 h-1 bg-slate-900 rounded-full overflow-hidden"
                  >
                    <motion.div 
                      className="h-full bg-blue-500"
                      animate={{ width: `${Math.min(100, volume * 2)}%` }}
                      transition={{ type: 'spring', bounce: 0, duration: 0.1 }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Fallback Search Input */}
            <div className="w-full max-w-xs relative group">
              <input 
                type="text"
                placeholder={t.ui.searchPlaceholder}
                className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-blue-500/50 transition-all backdrop-blur-xl"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    fetchWeather((e.target as HTMLInputElement).value);
                    (e.target as HTMLInputElement).value = '';
                  }
                }}
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors">
                <Clock className="w-4 h-4" />
              </div>
            </div>

            <div className="w-full space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-display font-bold mb-2">
                  {status === 'listening' ? t.ui.statusListening : 
                   status === 'processing' ? t.ui.statusProcessing : 
                   status === 'speaking' ? t.ui.statusSpeaking : t.ui.statusIdle}
                </h2>
                <p className="text-slate-500 text-sm font-medium">{t.ui.callToAction}</p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex flex-col gap-4 text-red-400 text-sm font-medium"
                >
                  <div className="flex items-center gap-4">
                    <AlertCircle className="w-6 h-6 shrink-0" />
                    <p>{error}</p>
                  </div>
                  {error.includes('запрещен') && (
                    <button 
                      onClick={() => alert('Нажмите на иконку замка в адресной строке браузера и установите Микрофон в положение "Разрешить", затем обновите страницу.')}
                      className="bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-600 transition-colors"
                    >
                      Как исправить?
                    </button>
                  )}
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Column: Weather Display */}
          <div className="lg:col-span-8 w-full" ref={weatherRef}>
            <AnimatePresence mode="wait">
              {weather && !loading ? (
                <motion.div
                  key="weather-content"
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  className="grid grid-cols-1 md:grid-cols-6 gap-5"
                >
                  {/* Main Hero Card */}
                  <div 
                    id="section-hero"
                    className={`md:col-span-6 bg-slate-900/40 backdrop-blur-3xl border rounded-[3rem] p-10 relative overflow-hidden group transition-all duration-700 ${
                      activeSection === 'hero' || activeSection === 'all' ? 'border-blue-500/50 scale-100 opacity-100' : 'border-white/10 scale-95 opacity-40'
                    }`}
                  >
                    <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[100px] -mr-40 -mt-40 group-hover:bg-blue-500/15 transition-all duration-1000" />
                    
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-10">
                      <div className="space-y-6">
                        <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-full w-fit">
                          <MapPin className="w-4 h-4 text-blue-400" />
                          <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-300">{weather.city}</span>
                        </div>
                        <div className="flex items-baseline gap-4">
                          <h3 className="text-9xl font-display font-bold tracking-tighter text-white drop-shadow-2xl">{weather.temp}°</h3>
                          <div className="space-y-2">
                            <p className={`text-3xl font-bold ${weatherColor}`}>{weather.description}</p>
                            <div className="flex items-center gap-3 text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                              <span>{t.ui.max} {weather.tempMax}°</span>
                              <span className="w-1 h-1 bg-slate-700 rounded-full" />
                              <span>{t.ui.min} {weather.tempMin}°</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-8 bg-white/5 rounded-[3rem] border border-white/10 backdrop-blur-xl shadow-2xl group-hover:scale-105 transition-transform duration-700">
                        <WeatherIcon className={`w-32 h-32 ${weatherColor} drop-shadow-[0_0_30px_rgba(255,255,255,0.1)]`} />
                      </div>
                    </div>

                    <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 border-t border-white/5 pt-10">
                      <StatItem label={t.ui.feelsLike} value={`${weather.feelsLike}°`} icon={Thermometer} color="text-orange-400" />
                      <StatItem label={t.ui.precip} value={`${weather.precipProb}%`} icon={Umbrella} color="text-blue-400" />
                      <StatItem label={t.ui.uvIndex} value={weather.uvIndex.toString()} icon={Sun} color="text-yellow-400" />
                      <StatItem label={t.ui.clouds} value={`${weather.cloudCover}%`} icon={Cloud} color="text-slate-400" />
                    </div>
                  </div>

                  {/* Air Quality Card */}
                  <div 
                    id="section-air"
                    className={`md:col-span-3 bg-slate-900/40 backdrop-blur-2xl border rounded-[2.5rem] p-8 transition-all duration-700 group ${
                      activeSection === 'air' || activeSection === 'all' ? 'border-emerald-500/50 scale-100 opacity-100' : 'border-white/10 scale-95 opacity-40'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                          <Activity className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h4 className="text-sm font-bold uppercase tracking-widest text-slate-400">{t.ui.airQuality}</h4>
                      </div>
                      <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border border-current ${getAQIDescription(weather.airQuality.aqi, lang).color}`}>
                        {getAQIDescription(weather.airQuality.aqi, lang).label}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <AirMetric label={t.ui.aqiIndex} value={weather.airQuality.aqi} />
                      <AirMetric label={t.ui.pm25} value={`${weather.airQuality.pm25} μg`} />
                      <AirMetric label={t.ui.pm10} value={`${weather.airQuality.pm10} μg`} />
                      <AirMetric label={t.ui.no2} value={`${weather.airQuality.no2} μg`} />
                    </div>
                  </div>

                  {/* Wind & Visibility */}
                  <div className="md:col-span-3 grid grid-cols-2 gap-5">
                    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col justify-between hover:bg-white/5 transition-colors">
                      <div className="flex items-center justify-between">
                        <AirIcon className="w-6 h-6 text-blue-400" />
                        <Navigation className="w-4 h-4 text-slate-500" style={{ transform: `rotate(${weather.windDirection}deg)` }} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.ui.wind}</p>
                        <p className="text-2xl font-display font-bold">{weather.windSpeed} {t.ui.unitWind}</p>
                      </div>
                    </div>
                    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col justify-between hover:bg-white/5 transition-colors">
                      <Eye className="w-6 h-6 text-orange-400" />
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.ui.visibility}</p>
                        <p className="text-2xl font-display font-bold">{weather.visibility} {t.ui.unitVis}</p>
                      </div>
                    </div>
                    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col justify-between hover:bg-white/5 transition-colors">
                      <Droplets className="w-6 h-6 text-indigo-400" />
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.ui.humidity}</p>
                        <p className="text-2xl font-display font-bold">{weather.humidity}%</p>
                      </div>
                    </div>
                    <div className="bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 flex flex-col justify-between hover:bg-white/5 transition-colors">
                      <Gauge className="w-6 h-6 text-purple-400" />
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.ui.pressure}</p>
                        <p className="text-2xl font-display font-bold">{weather.pressure} {t.ui.unitPress}</p>
                      </div>
                    </div>
                  </div>

                  {/* Sun & Update Info */}
                  <div className="md:col-span-4 bg-gradient-to-br from-orange-500/10 to-transparent backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 flex items-center justify-around">
                    <div className="text-center space-y-3">
                      <Sunrise className="w-8 h-8 text-orange-400 mx-auto" />
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.ui.sunrise}</p>
                        <p className="text-xl font-display font-bold">{formatTime(weather.sunrise, t.code)}</p>
                      </div>
                    </div>
                    <div className="w-px h-12 bg-white/10" />
                    <div className="text-center space-y-3">
                      <Sunset className="w-8 h-8 text-indigo-400 mx-auto" />
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.ui.sunset}</p>
                        <p className="text-xl font-display font-bold">{formatTime(weather.sunset, t.code)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center space-y-3">
                    <Clock className="w-6 h-6 text-slate-500" />
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{t.ui.updatedAt}</p>
                      <p className="text-xl font-display font-bold">{weather.updatedAt}</p>
                    </div>
                  </div>

                  {/* 5-Day Forecast Section */}
                  <div 
                    id="section-forecast"
                    className={`md:col-span-6 mt-4 transition-all duration-700 ${
                      activeSection === 'forecast' || activeSection === 'all' ? 'scale-100 opacity-100' : 'scale-95 opacity-40'
                    }`}
                  >
                    <h4 className="text-sm font-bold uppercase tracking-[0.3em] text-slate-500 mb-6 px-4">{t.ui.forecastTitle}</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                      {weather.forecast.map((day, i) => {
                        const Icon = WEATHER_CODES[day.code]?.icon || Cloud;
                        const color = WEATHER_CODES[day.code]?.color || 'text-slate-400';
                        const dateLabel = i === 0 ? t.ui.tomorrow : new Date(day.date).toLocaleDateString(t.code, { weekday: 'short', day: 'numeric' });
                        
                        return (
                          <motion.div
                            key={day.date}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-slate-900/40 backdrop-blur-2xl border border-white/5 rounded-[2rem] p-6 flex flex-col items-center text-center space-y-4 hover:bg-white/5 transition-colors"
                          >
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{dateLabel}</p>
                            <Icon className={`w-10 h-10 ${color}`} />
                            <div>
                              <p className="text-xl font-display font-bold text-white">{day.tempMax}°</p>
                              <p className="text-xs font-bold text-slate-500">{day.tempMin}°</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              ) : loading ? (
                <div className="w-full h-[600px] flex flex-col items-center justify-center space-y-8">
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-blue-500/10 rounded-full" />
                    <div className="absolute inset-0 w-24 h-24 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <div className="absolute inset-4 w-16 h-16 border-4 border-indigo-500/20 border-b-transparent rounded-full animate-[spin_1.5s_linear_infinite_reverse]" />
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-xl font-display font-bold text-white animate-pulse">{t.ui.syncing}</p>
                    <p className="text-slate-500 text-sm font-medium">{t.ui.connecting}</p>
                  </div>
                </div>
              ) : (
                <div className="w-full h-[600px] flex flex-col items-center justify-center border-2 border-dashed border-slate-900 rounded-[4rem] text-center p-16 group hover:border-slate-800 transition-colors">
                  <div className="w-32 h-32 rounded-[2.5rem] bg-slate-900 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-700 shadow-inner">
                    <Waves className="w-16 h-16 text-slate-800 group-hover:text-blue-500/20 transition-colors" />
                  </div>
                  <h3 className="text-3xl font-display font-bold text-slate-800 mb-4">{t.ui.standby}</h3>
                  <p className="text-slate-700 max-w-sm text-lg leading-relaxed">{t.ui.standbyDesc}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <footer className="mt-24 w-full pt-10 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
          <p>© 2026 WeatherVoice Intelligence Platform</p>
          <div className="flex gap-8">
            <span className="hover:text-slate-400 transition-colors cursor-default">Open-Meteo Core</span>
            <span className="hover:text-slate-400 transition-colors cursor-default">AirQuality AI</span>
            <span className="hover:text-slate-400 transition-colors cursor-default">Zero LLM Latency</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

// --- Sub-components ---

function StatusPill({ active, color, label }: { active: boolean; color: string; label: string }) {
  return (
    <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 flex items-center gap-2 ${
      active ? `${color} text-white shadow-lg shadow-${color.split('-')[1]}-500/20` : 'text-slate-600'
    }`}>
      {active && <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
      {label}
    </div>
  );
}

function StatItem({ label, value, icon: Icon, color }: { label: string; value: string; icon: any; color: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className={`w-3.5 h-3.5 ${color}`} />
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</p>
      </div>
      <p className="text-2xl font-display font-bold text-white">{value}</p>
    </div>
  );
}

function AirMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">{label}</p>
      <p className="text-lg font-display font-bold text-slate-200">{value}</p>
    </div>
  );
}
