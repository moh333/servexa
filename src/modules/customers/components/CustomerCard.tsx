import { MapPin, Phone } from 'lucide-react';
import type { Customer } from '../types';
import '../../devices/devices.css';

export interface CustomerCardProps {
  customer: Customer;
  onSelect: (customer: Customer) => void;
}

export function CustomerCard({ customer, onSelect }: CustomerCardProps) {
  const locationText = customer.governorate
    ? `${customer.city} — ${customer.governorate}`
    : customer.city;

  return (
    <button
      type="button"
      className="device-card"
      onClick={() => onSelect(customer)}
    >
      <div className="device-card__header">
        <div className="device-card__title-wrap">
          <span className="device-card__name">{customer.name}</span>
          {customer.code ? (
            <span className="device-card__serial">{customer.code}</span>
          ) : null}
        </div>
      </div>

      <div className="device-card__meta">
        {locationText ? (
          <span className="device-card__category">
            <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{locationText}</span>
          </span>
        ) : null}

        {customer.phone ? (
          <span className="device-card__category">
            <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
            <span className="device-detail-row__value--ltr">
              {customer.phone}
            </span>
          </span>
        ) : null}
      </div>
    </button>
  );
}
