import React from "react";
import "./Card.css";

type CardProps<T = any> = {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  data?: T;
  renderContent?: (data: T) => React.ReactNode;
  footer?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
};

export default function Card<T = any>({
  title,
  subtitle,
  imageUrl,
  data,
  renderContent,
  footer,
  onClick,
  className,
  children,
}: CardProps<T>) {
  return (
    <article className={["card", className].filter(Boolean).join(" ")} onClick={onClick}>
      {(title || subtitle || imageUrl) && (
        <header className="card__header">
          {imageUrl ? (
            <img className="card__image" src={imageUrl} alt={title || subtitle || ""} />
          ) : null}
          <div>
            {title ? <h3 className="card__title">{title}</h3> : null}
            {subtitle ? <p className="card__subtitle">{subtitle}</p> : null}
          </div>
        </header>
      )}

      <section className="card__content">
        {renderContent && data !== undefined
          ? renderContent(data as T)
          : children ?? (data ? <pre>{JSON.stringify(data, null, 2)}</pre> : null)}
      </section>

      {footer ? <footer className="card__footer">{footer}</footer> : null}
    </article>
  );
}

