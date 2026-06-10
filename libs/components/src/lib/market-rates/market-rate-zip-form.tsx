import './market-rate-zip-form.scss';
import { Button, Form } from 'react-bootstrap';
import { useState } from 'react';

interface MarketRateZipFormProps {
  onSubmit: (zip: string, type: 'electrical' | 'gas') => void
}

export function MarketRateZipForm({ onSubmit }: MarketRateZipFormProps) {
  const [zip, setZip] = useState('');
  const [type, setType] = useState<'electrical' | 'gas'>('electrical');

  const isValidZip = /^\d{5}$/.test(zip);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidZip) onSubmit(zip, type);
  };

  return (
    <div className="market-rate-zip-form">
      <h3 className="market-rate-zip-form__heading">
        Look up rates in your area
      </h3>
      <p className="market-rate-zip-form__subheading">
        Enter your zip code to see how local utility rates compare to state and national averages.
      </p>
      <Form className="market-rate-zip-form__row" onSubmit={handleSubmit}>
        <Form.Select
          aria-label="Energy type"
          onChange={e => setType(e.target.value as 'electrical' | 'gas')}
          style={{ maxWidth: '10rem' }}
          value={type}
        >
          <option value="electrical">
            Electrical
          </option>
          <option value="gas">
            Natural Gas
          </option>
        </Form.Select>
        <Form.Control
          aria-label="ZIP code"
          maxLength={5}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, '').slice(0, 5);
            setZip(value);
          }}
          placeholder="ZIP code"
          style={{ maxWidth: '8rem' }}
          type="text"
          value={zip}
        />
        <Button
          disabled={!isValidZip}
          type="submit"
          variant="primary"
        >
          Look up
        </Button>
      </Form>
    </div>
  );
}
