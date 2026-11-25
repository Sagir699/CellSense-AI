import { Heart, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import PhoneImage from "./PhoneImage";
import { favorite, usePersonal } from "../services/personal";
import type { Phone } from "../services/phoneApi";
export default function PhoneCard({ phone }: { phone: Phone }) {
  const { personal } = usePersonal();
  return (
    <article className="phone-card">
      <div className="phone-stage">
        <span className="tag">{phone.brand}</span>
        <button
          className="favorite"
          onClick={() => favorite(phone.id)}
          aria-label={`Favorite ${phone.name}`}
          aria-pressed={personal.favorites.includes(phone.id)}
        >
          <Heart
            size={18}
            fill={
              personal.favorites.includes(phone.id) ? "currentColor" : "none"
            }
          />
        </button>
        <Link to={`/phones/${phone.id}`}>
          <PhoneImage
            src={phone.image}
            name={phone.name}
            className="h-48 w-full"
          />
        </Link>
      </div>
      <div className="p-5">
        <p className="eyebrow">
          {phone.specSource ? "SOURCE CHECKED" : phone.dataSource === "mobileapi" ? "MOBILEAPI" : "CATALOGUE"}
        </p>
        <Link className="card-name" to={`/phones/${phone.id}`}>
          {phone.name}
          <ArrowUpRight size={18} />
        </Link>
        <p className="mt-2 line-clamp-1 text-sm text-muted">
          {phone.specs?.processor || "Specification research pending"}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-violet-50 pt-4">
          <div>
            <b>
              {phone.estimatedPrice
                ? `$${phone.estimatedPrice.toLocaleString()}`
                : "Price unavailable"}
            </b>
            <p className="mt-1 text-[11px] text-muted">
              {phone.priceBasis || "No verified price"}
              {phone.priceDate && ` · ${phone.priceDate}`}
            </p>
            {phone.priceVariant && <p className="mt-1 text-[11px] text-muted" title={phone.priceVariant}>{phone.priceVariant}</p>}
          </div>
          <Link
            to={`/phones/${phone.id}`}
            className="round-link"
            aria-label={`View ${phone.name}`}
          >
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
