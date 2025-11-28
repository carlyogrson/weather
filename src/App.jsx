import { useState } from "react";
import {
  WiDaySunny,
  WiCloud,
  WiStrongWind,
  WiThermometer,
} from "react-icons/wi";
import presenterPhoto from "./assets/myphoto.png"; // <-- غيّر الاسم إذا مختلف

// صورة سماء من الإنترنت
const SKY_BG_URL =
  "https://images.pexels.com/photos/3976320/pexels-photo-3976320.jpeg?auto=compress&cs=tinysrgb&w=1600";

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

// أزرار مدن سريعة
const QUICK_CITIES = [
  { label: "بغداد", value: "Baghdad" },
  { label: "الموصل", value: "Mosul" },
  { label: "البصرة", value: "Basra" },
  { label: "دبي", value: "Dubai" },
];

function App() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // دالة مشتركة لجلب الطقس لاسم مدينة معيّن
  const fetchWeatherForCity = async (cityName) => {
    setError("");
    setWeather(null);

    if (!cityName.trim()) {
      setError("اكتب اسم المدينة أولا.");
      return;
    }

    try {
      setLoading(true);

      // 1) نجيب الإحداثيات
      const geoRes = await fetch(
        `${GEO_API}?name=${encodeURIComponent(
          cityName
        )}&count=1&language=en&format=json`
      );
      if (!geoRes.ok) throw new Error("Geocoding request failed");

      const geoData = await geoRes.json();
      const location = geoData.results?.[0];

      if (!location) {
        setError("ما لقيت مدينة بهذا الاسم، جرّب تهجئة ثانية.");
        return;
      }

      const { latitude, longitude, name, country } = location;

      // 2) نجيب بيانات الطقس
      const weatherRes = await fetch(
        `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`
      );
      if (!weatherRes.ok) throw new Error("Weather request failed");

      const weatherData = await weatherRes.json();

      setWeather({
        locationName: name,
        country,
        current: weatherData.current,
        daily: weatherData.daily,
      });

      setLastUpdated(
        new Date().toLocaleString("ar-IQ", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      );
    } catch (err) {
      console.error(err);
      setError("صار خطأ غير متوقع، حاول مرة ثانية.");
    } finally {
      setLoading(false);
    }
  };

  // معالجة الفورم
  const handleSubmit = async (e) => {
    e.preventDefault();
    fetchWeatherForCity(city);
  };

  // دالة فور الضغط على زر مدينة سريعة
  const handleQuickCity = (value) => {
    setCity(value);
    fetchWeatherForCity(value);
  };

  const formatTemp = (t) => (t != null ? `${Math.round(t)}°C` : "--");

  return (
    <div
      className="min-h-screen relative flex items-center justify-center px-4 py-8 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${SKY_BG_URL})` }}
    >
      {/* طبقة خفيفة فوق الخلفية حتى النص يكون واضح */}
      <div className="absolute inset-0 bg-slate-950/60" />

      {/* المحتوى */}
      <div className="relative w-full max-w-5xl space-y-8 text-slate-50">
        {/* الهيدر */}
        <header className="flex flex-col-reverse md:flex-row-reverse items-center gap-6 md:gap-10">
          {/* النص */}
          <div className="text-center md:text-right space-y-3 md:space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 border border-sky-300/70 px-3 py-1 text-sm text-sky-100">
              <WiDaySunny className="text-xl" />
              تغطية مباشرة من أستوديو الطقس –{" "}
              <span className="font-semibold">محمد جوية</span>
            </p>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight">
              توقعات الطقس –{" "}
              <span className="text-sky-300">محمد الباقر كريم</span>
            </h1>

            <p className="text-slate-100 text-sm md:text-base max-w-xl mx-auto md:ml-auto md:mr-0">
              تطبيق طقس تفاعلي يعتمد على{" "}
              <span className="font-semibold text-sky-200">Weather API</span>{" "}
              من Open-Meteo، مع واجهة مستوحاة من قنوات الأخبار العالمية.
            </p>
          </div>

          {/* صورتك */}
          <div className="relative">
            <div className="absolute -inset-2 rounded-3xl bg-sky-500/50 blur-2xl opacity-80" />
            <img
              src={presenterPhoto}
              alt="محمد الباقر كريم - مقدّم النشرة الجوية"
              className="relative w-56 md:w-64 lg:w-72 rounded-3xl shadow-2xl object-cover border border-slate-200/60"
            />
          </div>
        </header>

        {/* الكارد الرئيسي */}
        <main className="bg-slate-900/90 border border-slate-600 rounded-3xl shadow-2xl backdrop-blur-xl px-4 py-6 md:px-6 md:py-7 space-y-6">
          {/* أزرار المدن السريعة */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-end">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => handleQuickCity(c.value)}
                className="text-xs md:text-sm px-3 py-1.5 rounded-full border border-sky-400/70 bg-sky-500/20 hover:bg-sky-400 hover:text-slate-900 transition font-semibold"
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* مربع البحث */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-stretch gap-3"
          >
            <div className="flex-1 flex items-center gap-2 rounded-full bg-slate-800 border border-slate-600 px-3 py-2">
              <WiCloud className="text-2xl text-sky-300" />
              <input
                type="text"
                placeholder="مثال: Baghdad, London, Paris..."
                className="w-full bg-transparent border-0 outline-none text-sm md:text-base placeholder:text-slate-400 text-slate-50"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm md:text-base font-semibold bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-900 shadow-lg shadow-sky-500/40 hover:shadow-sky-400/60 hover:-translate-y-0.5 transition disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "جاري التحميل..." : "عرض الطقس"}
            </button>
          </form>

          {/* رسالة خطأ */}
          {error && (
            <p className="text-sm md:text-base rounded-2xl bg-red-500/20 border border-red-500/60 text-red-100 px-4 py-3">
              {error}
            </p>
          )}

          {/* ملخص آخر تحديث */}
          {lastUpdated && (
            <p className="text-xs md:text-sm text-slate-200 text-center md:text-right">
              آخر تحديث: <span className="font-semibold">{lastUpdated}</span>
            </p>
          )}

          {/* النتائج */}
          {weather && (
            <section className="space-y-5">
              {/* الحالة الحالية */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-xl md:text-2xl font-bold">
                    {weather.locationName}, {weather.country}
                  </h2>
                  <p className="text-slate-200 text-sm md:text-base">
                    حالة الطقس الحالية في المدينة المختارة.
                  </p>
                </div>

                {weather.current && (
                  <div className="flex items-center gap-4 rounded-2xl bg-slate-800 border border-slate-600 px-4 py-3">
                    <WiThermometer className="text-4xl text-emerald-300" />
                    <div>
                      <p className="text-sm text-slate-300">الحرارة الآن</p>
                      <p className="text-2xl md:text-3xl font-bold">
                        {formatTemp(weather.current.temperature_2m)}
                      </p>
                    </div>
                    <div className="h-10 w-px bg-slate-600/60" />
                    <div className="flex items-center gap-2">
                      <WiStrongWind className="text-2xl text-sky-300" />
                      <div className="text-sm">
                        <p className="text-slate-300">سرعة الرياح</p>
                        <p className="font-semibold">
                          {weather.current.wind_speed_10m} km/h
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* الأيام القادمة */}
              {weather.daily && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold text-sky-200">
                    توقع درجات الحرارة للأيام الجاية
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                    {weather.daily.time.map((date, index) => (
                      <div
                        key={date}
                        className="group rounded-2xl bg-slate-900 border border-slate-700 px-3 py-3 text-sm hover:border-sky-400 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-500/30 transition-transform"
                      >
                        <p className="font-semibold mb-1 text-sky-200">
                          {date}
                        </p>
                        <p className="text-slate-100">
                          Max:{" "}
                          {formatTemp(
                            weather.daily.temperature_2m_max[index]
                          )}
                        </p>
                        <p className="text-slate-100">
                          Min:{" "}
                          {formatTemp(
                            weather.daily.temperature_2m_min[index]
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </main>

        {/* فوتر بسيط */}
        <footer className="text-xs text-center text-slate-300 pt-2">
          قناة الطقس – بإدارة{" "}
          <span className="font-semibold text-sky-200">
            محمد الباقر كريم
          </span>
        </footer>
      </div>
    </div>
  );
}

export default App;

