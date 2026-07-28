import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % banners.length), 5500);
    return () => clearInterval(t);
  }, [banners.length]);

  if (!banners.length) return null;
  const banner = banners[index];

  return (
    <div className="billboard">
      <div
        className="billboard__slide"
        onClick={() => banner.linkUrl && navigate(banner.linkUrl)}
        style={{ cursor: banner.linkUrl ? "pointer" : "default" }}
      >
        <img src={banner.imageUrl} alt={banner.title} />
        <div className="billboard__copy">
          <span className="billboard__eyebrow">Реклама</span>
          <h2>{banner.title}</h2>
          {banner.subtitle && <p>{banner.subtitle}</p>}
        </div>
      </div>
      {banners.length > 1 && (
        <div className="billboard__dots">
          {banners.map((b, i) => (
            <button
              key={b.id}
              className={"billboard__dot" + (i === index ? " billboard__dot--active" : "")}
              onClick={() => setIndex(i)}
              aria-label={`Слайд ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
