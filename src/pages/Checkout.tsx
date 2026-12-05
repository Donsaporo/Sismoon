import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowRight, Check, AlertCircle, Loader, CalendarDays, Users, BedDouble, Phone, MessageCircle, Mail } from 'lucide-react';
import { useBooking } from '../components/BookingContext';
import { Breadcrumbs } from '../components/Shared';
import { BookingService } from '../booking/BookingService';
import { bookingConfig } from '../booking/config';
import { villaList, roomPages, hotelInfo } from '../data/catalog';
import type { QuoteResult, Reservation } from '../booking/types';
import { formatCurrency, nightsLabel, guestsLabel, formatDateShort, nightsBetween, isQuoteExpired, generateIdempotencyKey } from '../booking/utils';
import { useNavigate } from '../router';const billingCountries = [{"code":"591","name":"Panamá"},{"code":"004","name":"Afganistán"},{"code":"008","name":"Albania"},{"code":"276","name":"Alemania"},{"code":"020","name":"Andorra"},{"code":"024","name":"Angola"},{"code":"660","name":"Anguila"},{"code":"010","name":"Antártida"},{"code":"028","name":"Antigua y Barbuda"},{"code":"682","name":"Arabia Saudita"},{"code":"012","name":"Argelia"},{"code":"032","name":"Argentina"},{"code":"051","name":"Armenia"},{"code":"533","name":"Aruba"},{"code":"036","name":"Australia"},{"code":"040","name":"Austria"},{"code":"031","name":"Azerbaiyán"},{"code":"044","name":"Bahamas"},{"code":"048","name":"Bahrein"},{"code":"050","name":"Bangladesh"},{"code":"052","name":"Barbados"},{"code":"112","name":"Belarús"},{"code":"056","name":"Bélgica"},{"code":"084","name":"Belice"},{"code":"204","name":"Benin"},{"code":"060","name":"Bermuda"},{"code":"064","name":"Bhután"},{"code":"068","name":"Bolivia (Estado Plurinacional de)"},{"code":"535","name":"Bonaire, San Eustaquio y Saba"},{"code":"070","name":"Bosnia y Herzegovina"},{"code":"072","name":"Botswana"},{"code":"076","name":"Brasil"},{"code":"096","name":"Brunei Darussalam"},{"code":"100","name":"Bulgaria"},{"code":"854","name":"Burkina Faso"},{"code":"108","name":"Burundi"},{"code":"132","name":"Cabo Verde"},{"code":"116","name":"Camboya"},{"code":"120","name":"Camerún"},{"code":"124","name":"Canadá"},{"code":"148","name":"Chad"},{"code":"203","name":"Chequia"},{"code":"152","name":"Chile"},{"code":"156","name":"China"},{"code":"344","name":"China, región administrativa especial de Hong Kong"},{"code":"446","name":"China, región administrativa especial de Macao"},{"code":"196","name":"Chipre"},{"code":"170","name":"Colombia"},{"code":"174","name":"Comoras"},{"code":"178","name":"Congo"},{"code":"188","name":"Costa Rica"},{"code":"384","name":"Côte d’Ivoire"},{"code":"191","name":"Croacia"},{"code":"192","name":"Cuba"},{"code":"531","name":"Curazao"},{"code":"208","name":"Dinamarca"},{"code":"262","name":"Djibouti"},{"code":"212","name":"Dominica"},{"code":"218","name":"Ecuador"},{"code":"818","name":"Egipto"},{"code":"222","name":"El Salvador"},{"code":"784","name":"Emiratos Árabes Unidos"},{"code":"232","name":"Eritrea"},{"code":"703","name":"Eslovaquia"},{"code":"705","name":"Eslovenia"},{"code":"724","name":"España"},{"code":"275","name":"Estado de Palestina"},{"code":"840","name":"Estados Unidos de América"},{"code":"233","name":"Estonia"},{"code":"748","name":"Eswatini"},{"code":"231","name":"Etiopía"},{"code":"643","name":"Federación de Rusia"},{"code":"242","name":"Fiji"},{"code":"608","name":"Filipinas"},{"code":"246","name":"Finlandia"},{"code":"250","name":"Francia"},{"code":"266","name":"Gabón"},{"code":"270","name":"Gambia"},{"code":"268","name":"Georgia"},{"code":"239","name":"Georgia del Sur y las Islas Sandwich del Sur"},{"code":"288","name":"Ghana"},{"code":"292","name":"Gibraltar"},{"code":"308","name":"Granada"},{"code":"300","name":"Grecia"},{"code":"304","name":"Groenlandia"},{"code":"312","name":"Guadalupe"},{"code":"316","name":"Guam"},{"code":"320","name":"Guatemala"},{"code":"254","name":"Guayana Francesa"},{"code":"831","name":"Guernsey"},{"code":"324","name":"Guinea"},{"code":"226","name":"Guinea Ecuatorial"},{"code":"624","name":"Guinea-Bissau"},{"code":"328","name":"Guyana"},{"code":"332","name":"Haití"},{"code":"340","name":"Honduras"},{"code":"348","name":"Hungría"},{"code":"356","name":"India"},{"code":"360","name":"Indonesia"},{"code":"364","name":"Irán (República Islámica del)"},{"code":"368","name":"Iraq"},{"code":"372","name":"Irlanda"},{"code":"074","name":"Isla Bouvet"},{"code":"162","name":"Isla Christmas"},{"code":"833","name":"Isla de Man"},{"code":"574","name":"Isla Norfolk"},{"code":"352","name":"Islandia"},{"code":"248","name":"Islas Åland"},{"code":"136","name":"Islas Caimán"},{"code":"166","name":"Islas Cocos (Keeling)"},{"code":"184","name":"Islas Cook"},{"code":"234","name":"Islas Feroe"},{"code":"334","name":"Islas Heard y McDonald"},{"code":"238","name":"Islas Malvinas (Falkland)"},{"code":"580","name":"Islas Marianas Septentrionales"},{"code":"584","name":"Islas Marshall"},{"code":"581","name":"Islas menores alejadas de Estados Unidos"},{"code":"090","name":"Islas Salomón"},{"code":"744","name":"Islas Svalbard y Jan Mayen"},{"code":"796","name":"Islas Turcas y Caicos"},{"code":"092","name":"Islas Vírgenes Británicas"},{"code":"850","name":"Islas Vírgenes de los Estados Unidos"},{"code":"876","name":"Islas Wallis y Futuna"},{"code":"376","name":"Israel"},{"code":"380","name":"Italia"},{"code":"388","name":"Jamaica"},{"code":"392","name":"Japón"},{"code":"832","name":"Jersey"},{"code":"400","name":"Jordania"},{"code":"398","name":"Kazajstán"},{"code":"404","name":"Kenya"},{"code":"417","name":"Kirguistán"},{"code":"296","name":"Kiribati"},{"code":"414","name":"Kuwait"},{"code":"426","name":"Lesotho"},{"code":"428","name":"Letonia"},{"code":"422","name":"Líbano"},{"code":"430","name":"Liberia"},{"code":"434","name":"Libia"},{"code":"438","name":"Liechtenstein"},{"code":"440","name":"Lituania"},{"code":"442","name":"Luxemburgo"},{"code":"807","name":"Macedonia del Norte"},{"code":"450","name":"Madagascar"},{"code":"458","name":"Malasia"},{"code":"454","name":"Malawi"},{"code":"462","name":"Maldivas"},{"code":"466","name":"Malí"},{"code":"470","name":"Malta"},{"code":"504","name":"Marruecos"},{"code":"474","name":"Martinica"},{"code":"480","name":"Mauricio"},{"code":"478","name":"Mauritania"},{"code":"175","name":"Mayotte"},{"code":"484","name":"México"},{"code":"583","name":"Micronesia (Estados Federados de)"},{"code":"492","name":"Mónaco"},{"code":"496","name":"Mongolia"},{"code":"499","name":"Montenegro"},{"code":"500","name":"Montserrat"},{"code":"508","name":"Mozambique"},{"code":"104","name":"Myanmar"},{"code":"516","name":"Namibia"},{"code":"520","name":"Naoero"},{"code":"524","name":"Nepal"},{"code":"558","name":"Nicaragua"},{"code":"562","name":"Níger"},{"code":"566","name":"Nigeria"},{"code":"570","name":"Niue"},{"code":"578","name":"Noruega"},{"code":"540","name":"Nueva Caledonia"},{"code":"554","name":"Nueva Zelandia"},{"code":"512","name":"Omán"},{"code":"528","name":"Países Bajos (Reino de los)"},{"code":"586","name":"Pakistán"},{"code":"585","name":"Palau"},{"code":"598","name":"Papua Nueva Guinea"},{"code":"600","name":"Paraguay"},{"code":"604","name":"Perú"},{"code":"612","name":"Pitcairn"},{"code":"258","name":"Polinesia Francesa"},{"code":"616","name":"Polonia"},{"code":"620","name":"Portugal"},{"code":"630","name":"Puerto Rico"},{"code":"634","name":"Qatar"},{"code":"826","name":"Reino Unido de Gran Bretaña e Irlanda del Norte"},{"code":"760","name":"República Árabe Siria"},{"code":"140","name":"República Centroafricana"},{"code":"410","name":"República de Corea"},{"code":"498","name":"República de Moldova"},{"code":"180","name":"República Democrática del Congo"},{"code":"418","name":"República Democrática Popular Lao"},{"code":"214","name":"República Dominicana"},{"code":"408","name":"República Popular Democrática de Corea"},{"code":"834","name":"República Unida de Tanzanía"},{"code":"638","name":"Reunión"},{"code":"642","name":"Rumania"},{"code":"646","name":"Rwanda"},{"code":"732","name":"Sáhara Occidental"},{"code":"659","name":"Saint Kitts y Nevis"},{"code":"882","name":"Samoa"},{"code":"016","name":"Samoa Americana"},{"code":"652","name":"San Barthélemy"},{"code":"674","name":"San Marino"},{"code":"663","name":"San Martín (parte francesa)"},{"code":"534","name":"San Martín (parte Holandesa)"},{"code":"666","name":"San Pedro y Miquelón"},{"code":"670","name":"San Vicente y las Granadinas"},{"code":"654","name":"Santa Elena"},{"code":"662","name":"Santa Lucía"},{"code":"336","name":"Santa Sede"},{"code":"678","name":"Santo Tomé y Príncipe"},{"code":"686","name":"Senegal"},{"code":"688","name":"Serbia"},{"code":"690","name":"Seychelles"},{"code":"694","name":"Sierra Leona"},{"code":"702","name":"Singapur"},{"code":"706","name":"Somalia"},{"code":"144","name":"Sri Lanka"},{"code":"710","name":"Sudáfrica"},{"code":"729","name":"Sudán"},{"code":"728","name":"Sudán del Sur"},{"code":"752","name":"Suecia"},{"code":"756","name":"Suiza"},{"code":"740","name":"Suriname"},{"code":"764","name":"Tailandia"},{"code":"762","name":"Tayikistán"},{"code":"086","name":"Territorio Británico del Océano Índico"},{"code":"260","name":"Territorio de las Tierras Australes Francesas"},{"code":"626","name":"Timor-Leste"},{"code":"768","name":"Togo"},{"code":"772","name":"Tokelau"},{"code":"776","name":"Tonga"},{"code":"780","name":"Trinidad y Tabago"},{"code":"788","name":"Túnez"},{"code":"792","name":"Türkiye"},{"code":"795","name":"Turkmenistán"},{"code":"798","name":"Tuvalu"},{"code":"804","name":"Ucrania"},{"code":"800","name":"Uganda"},{"code":"858","name":"Uruguay"},{"code":"860","name":"Uzbekistán"},{"code":"548","name":"Vanuatu"},{"code":"862","name":"Venezuela (República Bolivariana de)"},{"code":"704","name":"Viet Nam"},{"code":"887","name":"Yemen"},{"code":"894","name":"Zambia"},{"code":"716","name":"Zimbabwe"}];



const bookingService = new BookingService(bookingConfig);

type CheckoutStep = 'guest' | 'review' | 'payment' | 'result';

const stepLabels: { key: CheckoutStep; label: string }[] = [
  { key: 'guest', label: 'Tus datos' },
  { key: 'review', label: 'Revisión' },
  { key: 'payment', label: 'Pago' },
  { key: 'result', label: 'Confirmación' },
];

function StepIndicator({ current }: { current: CheckoutStep }) {
  const currentIdx = stepLabels.findIndex((s) => s.key === current);
  return (
    <div className="checkout-steps-indicator">
      {stepLabels.map((step, idx) => (
        <div key={step.key} style={{ display: 'contents' }}>
          <div className={`checkout-step-item ${idx === currentIdx ? 'active' : idx < currentIdx ? 'done' : ''}`}>
            <span className="checkout-step-num">{idx < currentIdx ? <Check size={14} /> : idx + 1}</span>
            {step.label}
          </div>
          {idx < stepLabels.length - 1 && <div className={`checkout-step-line ${idx < currentIdx ? 'done' : ''}`} />}
        </div>
      ))}
    </div>
  );
}

export default function Checkout() {
  const { state, searchQuery, setQuote, setGuest } = useBooking();
  const navigate = useNavigate();
  const [step, setStep] = useState<CheckoutStep>('guest');
  const [quote, setQuoteState] = useState<QuoteResult | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [paymentFrame, setPaymentFrame] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const paymentFrameRef = useRef<HTMLIFrameElement>(null);
  const [processing, setProcessing] = useState(false);
  const [formError, setFormError] = useState('');

  const accommodationName = getAccommodationName(state.selectedAccommodationId);

  const fetchQuote = useCallback(async () => {
    if (!state.selectedAccommodationId || !state.checkIn || !state.checkOut) return;
    setLoadingQuote(true);
    setQuoteError('');
    const q = await bookingService.getQuote(
      searchQuery,
      state.selectedAccommodationId,
      state.selectedPlanId,
      state.extras,
    );
    if (!q) {
      setQuoteError('No pudimos obtener una cotización para esta selección. Prueba con otras fechas o contáctanos directamente.');
      setLoadingQuote(false);
      return;
    }
    setQuoteState(q);
    setQuote(q);
    setLoadingQuote(false);
  }, [state.selectedAccommodationId, state.selectedPlanId, state.checkIn, state.checkOut, state.extras, searchQuery, setQuote]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  useEffect(() => {
    if (step !== 'payment') return;
    const configuredUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const callbackOrigin = configuredUrl ? new URL(configuredUrl).origin : '';
    const onPaymentResult = (event: MessageEvent) => {
      if (!callbackOrigin || event.origin !== callbackOrigin || event.source !== paymentFrameRef.current?.contentWindow) return;
      const result = event.data as { type?: string; success?: boolean; pending?: boolean; message?: string; reservationId?: string; paymentId?: string; lobbyBookingIds?: unknown };
      if (result?.type !== 'sistermoon-payment-result') return;
      const bookingIds = Array.isArray(result.lobbyBookingIds) ? result.lobbyBookingIds.filter((id): id is number => typeof id === 'number') : [];
      if (result.success && quote) {
        setReservation({
          reservationId: result.reservationId || bookingIds.join(',') || paymentId,
          quote, guest: state.guest, status: 'created', createdAt: new Date().toISOString(),
          lobbyBookingIds: bookingIds, lobbyRawStatus: 'created', idempotencyKey: result.reservationId || paymentId,
        });
        setStep('result');
        return;
      }
      if (result.pending) {
        setReservation({
          reservationId: result.paymentId || paymentId, quote: quote as QuoteResult, guest: state.guest,
          status: 'unknown', createdAt: new Date().toISOString(), lobbyBookingIds: [], lobbyRawStatus: 'pending',
          idempotencyKey: result.paymentId || paymentId,
        });
        setStep('result');
        return;
      }
      setFormError(result.message || 'El pago no se completó y no se registró la reserva. Puedes intentarlo nuevamente.');
      setPaymentFrame('');
      setPaymentId('');
      setStep('review');
    };
    window.addEventListener('message', onPaymentResult);
    return () => window.removeEventListener('message', onPaymentResult);
  }, [step, quote, paymentId, state.guest]);

  if (!state.selectedAccommodationId) {
    return (
      <div className="page">
        <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Reservar', to: '/reservar' }, { label: 'Checkout' }]} />
        <div className="checkout-empty">
          <h1>No hay una selección activa</h1>
          <p>Elige un alojamiento desde la página de resultados para iniciar tu reserva.</p>
          <button className="dark-button" onClick={() => navigate('/reservar')}>Ver disponibilidad <ArrowRight size={15} /></button>
        </div>
      </div>
    );
  }

  const nights = nightsBetween(state.checkIn, state.checkOut); const isTempPaymentTest = state.guest.notes.trim() === 'SM-SISTERMOON-PROD-TEST-110';

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = state.guest;
    if (!g.firstName.trim() || !g.lastName.trim()) { setFormError('Indica nombre y apellido del titular.'); return; }
    if (!g.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email)) { setFormError('Indica un correo válido.'); return; }
    if (g.phone.replace(/\D/g, '').length < 8 || g.phone.replace(/\D/g, '').length > 15) { setFormError('Indica el teléfono con su código internacional, por ejemplo +507 6611-5399.'); return; }
    const address = g.billingAddress;
    if (!address.line1.trim() || !address.city.trim() || !/^\d{3}$/.test(address.countryCode)) { setFormError('Completa la dirección, la ciudad y el país de facturación.'); return; }
    setFormError('');
    setStep('review');
  };

  const handleConfirm = async () => {
    if (!quote) return;
    if (isQuoteExpired(quote.expiresAt)) {
      setFormError('La cotización ha expirado. Vuelve a buscar para obtener una nueva.');
      return;
    }
    setProcessing(true);
    setFormError('');
    try {
      const idempotencyKey = generateIdempotencyKey();
      const payment = await bookingService.startPayment(quote, state.guest, idempotencyKey);
      setPaymentId(payment.paymentId);
      setPaymentFrame(payment.redirectData);
      setStep('payment');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Ocurrió un error al procesar tu reserva. Inténtalo de nuevo o contáctanos.');
    }
    setProcessing(false);
  };

  return (
    <div className="page checkout-page">
      <Breadcrumbs items={[{ label: 'Inicio', to: '/' }, { label: 'Reservar', to: '/reservar' }, { label: 'Checkout' }]} />

      <div className="booking-info-banner">
        <strong>Pago seguro en línea</strong> · La reserva se registra en Lobby únicamente después de que PowerTranz confirme el cobro.
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          <StepIndicator current={step} />
          {step === 'guest' && (
            <section className="checkout-step">
              <h1>Tus datos</h1>
              <p className="checkout-step-desc">Necesitamos unos datos básicos para preparar tu reserva.</p>
              <form className="checkout-form" onSubmit={handleGuestSubmit}>
                <div className="form-row-2">
                  <label>Nombre
                    <input type="text" required value={state.guest.firstName} onChange={(e) => setGuest({ ...state.guest, firstName: e.target.value })} />
                  </label>
                  <label>Apellido
                    <input type="text" required value={state.guest.lastName} onChange={(e) => setGuest({ ...state.guest, lastName: e.target.value })} />
                  </label>
                </div>
                <label>Correo electrónico
                  <input type="email" required value={state.guest.email} onChange={(e) => setGuest({ ...state.guest, email: e.target.value })} />
                </label>
                <label>Teléfono
                  <input type="tel" required value={state.guest.phone} onChange={(e) => setGuest({ ...state.guest, phone: e.target.value })} />
                  <small>Incluye el código internacional, por ejemplo +507 6611-5399.</small>
                </label>
                <section className="billing-address-fields" aria-labelledby="billing-address-heading">
                  <h2 id="billing-address-heading">Dirección de facturación</h2>
                  <p className="checkout-step-desc">Usa la dirección asociada a la tarjeta. Se envía a PowerTranz para la verificación 3DS y no se guarda como dato de la reserva.</p>
                  <label>Dirección
                    <input type="text" required maxLength={30} autoComplete="address-line1" value={state.guest.billingAddress.line1} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, line1: e.target.value } })} />
                  </label>
                  <label>Dirección, línea 2 (opcional)
                    <input type="text" maxLength={30} autoComplete="address-line2" value={state.guest.billingAddress.line2} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, line2: e.target.value } })} />
                  </label>
                  <div className="form-row-2">
                    <label>Ciudad
                      <input type="text" required maxLength={25} autoComplete="address-level2" value={state.guest.billingAddress.city} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, city: e.target.value } })} />
                    </label>
                    <label>Provincia o estado (opcional)
                      <input type="text" maxLength={25} placeholder="Opcional" autoComplete="address-level1" value={state.guest.billingAddress.state} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, state: e.target.value.toUpperCase() } })} />
                    </label>
                  </div>
                  <div className="form-row-2">
                    <label>Código postal (opcional)
                      <input type="text" maxLength={10} placeholder="Opcional" autoComplete="postal-code" value={state.guest.billingAddress.postalCode} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, postalCode: e.target.value } })} />
                    </label>
                    <label>País de facturación
                      <select required autoComplete="country" value={state.guest.billingAddress.countryCode} onChange={(e) => setGuest({ ...state.guest, billingAddress: { ...state.guest.billingAddress, countryCode: e.target.value } })}>{billingCountries.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}</select>
                    </label>
                  </div>
                </section>
                <label>Notas (opcional)
                  <textarea rows={3} placeholder="Mascotas, horario de llegada, lo que quieras agregar" value={state.guest.notes} onChange={(e) => setGuest({ ...state.guest, notes: e.target.value })} />{isTempPaymentTest && <small>Prueba temporal activa: BAC cobrará USD 1.10 y Lobby registrará USD 1.00 como abono parcial.</small>}
                </label>
                {formError && <p className="field-error" role="alert">{formError}</p>}
                <button className="dark-button" type="submit">Continuar a revisión <ArrowRight size={16} /></button>
              </form>
            </section>
          )}

          {step === 'review' && (
            <section className="checkout-step">
              <h1>Revisa tu reserva</h1>
              <p className="checkout-step-desc">Revisa el total con los impuestos aplicados y continúa al pago seguro para confirmar tu estancia.</p>
              <div className="payment-box">
                <div className="review-details">
                  <div className="review-row"><CalendarDays size={16} /> <span>{formatDateShort(state.checkIn)} — {formatDateShort(state.checkOut)}</span></div>
                  <div className="review-row"><span>{nightsLabel(nights)}</span></div>
                  <div className="review-row"><Users size={16} /> <span>{guestsLabel(searchQuery.guests)}</span></div>
                  <div className="review-row"><BedDouble size={16} /> <span>{accommodationName}</span></div>
                  <div className="review-row review-guest">
                    <strong>Titular:</strong> {state.guest.firstName} {state.guest.lastName}
                    <br />
                    <strong>Contacto:</strong> {state.guest.email} · {state.guest.phone}
                  </div>
                </div>
                {quote && (
                  <div className="review-price-box">
                    <div className="review-nights-breakdown">
                      {quote.nights.map((n) => (
                        <div key={n.date} className="summary-line">
                          <span>{formatDateShort(n.date)}</span>
                          <span>{formatCurrency(n.amountCents)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="summary-line"><span>ITBMS de hospedaje (10%)</span><span>{formatCurrency(quote.nights.reduce((sum, n) => sum + roundMoney(n.amountCents * 0.10), 0))}</span></div>
                    <div className="summary-line summary-total"><span>{isTempPaymentTest ? 'Cargo de prueba' : 'Total a pagar ahora'}</span><strong>{formatCurrency(isTempPaymentTest ? 1.10 : quote.totalCents)}</strong></div>
                    {isTempPaymentTest ? <p className="review-pay-at-hotel">Prueba temporal: PowerTranz cobrará USD 1.10. Lobby registrará USD 1.00 como abono parcial y dejará el saldo pendiente.</p> : <p className="review-pay-at-hotel">El cobro se procesa ahora con tarjeta. La reserva se confirma después de la aprobación.</p>}
                    {quote.inclusions.length > 0 && (
                      <div className="review-inclusions">
                        {quote.inclusions.map((inc) => (
                          <div key={inc} className="summary-inclusion"><Check size={13} /> {inc}</div>
                        ))}
                      </div>
                    )}
                    {quote.conditions.map((cond) => (
                      <p key={cond} className="summary-condition">{cond}</p>
                    ))}

                  </div>
                )}
                {formError && <p className="field-error" role="alert">{formError}</p>}
                <button className="dark-button checkout-pay-btn" onClick={handleConfirm} disabled={processing}>
                  {processing ? <><Loader size={16} className="spin" /> Preparando pago...</> : <>Pagar y confirmar <ArrowRight size={16} /></>}
                </button>
              </div>
            </section>
          )}

          {step === 'payment' && (
            <section className="checkout-step checkout-payment">
              <h1>Pago seguro</h1>
              <p className="checkout-step-desc">{isTempPaymentTest ? 'Prueba temporal: verifica que BAC muestre USD 1.10 antes de continuar.' : 'Completa el pago en el formulario protegido de BAC/PowerTranz. No cierres esta ventana; al finalizar volverás aquí.'}</p>
              {paymentFrame ? (
                <iframe ref={paymentFrameRef} title="Pago seguro PowerTranz" srcDoc={paymentFrame}  allow="payment *" style={{ width: '100%', minHeight: 720, border: 0, borderRadius: 12, background: '#fff' }} />
              ) : (
                <div className="payment-box"><Loader size={18} className="spin" /> Preparando la pasarela de pago...</div>
              )}
              <p className="review-tax-notice">Si el banco aprueba el cobro, Lobby registrará la reserva automáticamente. Si la pantalla queda pendiente, no vuelvas a pagar; contáctanos.</p>
            </section>
          )}

          {step === 'result' && reservation && (
            <section className="checkout-step checkout-result">
              <ResultView reservation={reservation} onNewSearch={() => navigate('/reservar')} />
            </section>
          )}
        </div>

        <aside className="checkout-summary">
          <div className="summary-panel">
            <h3>Resumen de tu estancia</h3>
            <div className="summary-row"><CalendarDays size={15} /> <span>{formatDateShort(state.checkIn)} — {formatDateShort(state.checkOut)}</span></div>
            <div className="summary-row"><span>{nightsLabel(nights)}</span></div>
            <div className="summary-row"><Users size={15} /> <span>{guestsLabel(searchQuery.guests)}</span></div>
            <div className="summary-row"><BedDouble size={15} /> <span>{accommodationName}</span></div>
            <hr />
            {loadingQuote && <p className="summary-loading">Obteniendo cotización...</p>}
            {quoteError && <p className="summary-error">{quoteError}</p>}
            {quote && (
              <>
                <div className="summary-line"><span>Alojamiento</span><span>{formatCurrency(quote.accommodationSubtotalCents)}</span></div>
                {quote.extrasTotalCents > 0 && <div className="summary-line"><span>Adicionales</span><span>{formatCurrency(quote.extrasTotalCents)}</span></div>}
                <div className="summary-line"><span>ITBMS de hospedaje (10%)</span><span>{formatCurrency(quote.nights.reduce((sum, n) => sum + roundMoney(n.amountCents * 0.10), 0))}</span></div>
                <div className="summary-line summary-total"><span>{isTempPaymentTest ? 'Cargo de prueba' : 'Total a pagar ahora'}</span><strong>{formatCurrency(isTempPaymentTest ? 1.10 : quote.totalCents)}</strong></div>
                <div className="summary-line"><span>Pago</span><span>Tarjeta en línea</span></div>
                {quote.inclusions.map((inc) => (
                  <div key={inc} className="summary-inclusion"><Check size={13} /> {inc}</div>
                ))}
                {quote.conditions.map((cond) => (
                  <p key={cond} className="summary-condition">{cond}</p>
                ))}
                <p className="summary-avg">Promedio {formatCurrency(quote.averagePerNightCents)} por noche</p>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ResultView({ reservation, onNewSearch }: { reservation: Reservation; onNewSearch: () => void }) {
  const isCreated = reservation.status === 'created';
  const isUnknown = reservation.status === 'unknown';
  const lobbyRef = reservation.lobbyBookingIds.length > 0
    ? reservation.lobbyBookingIds.join(', ')
    : reservation.reservationId;

  return (
    <>
      {isCreated && (
        <div className="result-status result-approved">
          <div className="result-status-icon"><Check size={40} /></div>
          <h1>Tu reserva está registrada</h1>
          <p className="result-localizer">Número de reserva: <strong>{lobbyRef}</strong></p>
          {reservation.lobbyBookingIds.length > 1 && (
            <p className="result-distributed-note">
              Tu estancia se asignó en varias reservas ({reservation.lobbyBookingIds.length}). Esto puede significar que tu estancia se distribuye entre habitaciones. Te confirmaremos los detalles al contactarte.
            </p>
          )}
          <p>El pago fue procesado. Nos pondremos en contacto contigo para coordinar los detalles de tu llegada.</p>
        </div>
      )}
      {isUnknown && (
        <div className="result-status result-sync-pending">
          <div className="result-status-icon"><Loader size={40} /></div>
          <h1>Estamos verificando el pago y la reserva</h1>
          <p className="result-localizer">Referencia: <strong>{reservation.reservationId}</strong></p>
          <p>El resultado todavía no se ha confirmado. No vuelvas a pagar ni a enviar la reserva; contáctanos para verificar el estado.</p>
        </div>
      )}

      <div className="result-contact-box">
        <h2>¿Necesitas ayuda con tu llegada?</h2>
        <div className="result-contact-items">
          <a href={hotelInfo.whatsappLink} target="_blank" rel="noopener noreferrer" className="result-contact-item">
            <MessageCircle size={20} />
            <span>WhatsApp: {hotelInfo.whatsappDisplay}</span>
          </a>
          <a href={`tel:+${hotelInfo.whatsappNumber}`} className="result-contact-item">
            <Phone size={20} />
            <span>Teléfono: {hotelInfo.whatsappDisplay}</span>
          </a>
          <a href="mailto:reservas@sismoon.obzide.com" className="result-contact-item">
            <Mail size={20} />
            <span>Correo: reservas@sismoon.obzide.com</span>
          </a>
        </div>
        <p className="result-contact-note">{hotelInfo.hours}</p>
      </div>

      <div className="result-actions">
        <button className="dark-button" onClick={onNewSearch}>Hacer una nueva búsqueda <ArrowRight size={15} /></button>
      </div>
    </>
  );
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getAccommodationName(id: string | null): string {
  if (!id) return '';
  if (id.startsWith('villa-')) {
    const v = villaList.find((v) => v.slug === id);
    return v?.name ?? id;
  }
  if (id === 'glamping') return 'Glamping';
  const r = roomPages.find((r) => r.slug === id);
  return r?.label ?? id;
}
