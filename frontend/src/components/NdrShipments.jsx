
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Package,
  X,
  RefreshCw,
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle,
  Loader,
  ArrowUpRight
} from 'lucide-react';

import {
  getShipments,
  getShipmentDetails,
  scheduleReattempt,
  updateShipmentAddress,
  convertToPrepaid,
  initiateRTO
} from '../services/shipmentService';

import './NdrShipments.css';

const todayString = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, '0')}-${String(result.getDate()).padStart(2, '0')}`;
};

function NdrShipments() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState('ALL');

  const [selectedShipment, setSelectedShipment] = useState(null);
  const [shipmentDetails, setShipmentDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [message, setMessage] = useState(null);
  const [actionLoading, setActionLoading] = useState('');

  const [reattemptDate, setReattemptDate] = useState('');
  const [reattemptSlot, setReattemptSlot] = useState('morning');

  const [addressForm, setAddressForm] = useState({
    line1: '',
    landmark: '',
    city: '',
    pincode: ''
  });

  const dateMin = todayString();
  const dateMax = addDays(new Date(), 3);

  const fetchShipments = async () => {
    try {
      setLoading(true);
      setListError('');

      const data = await getShipments();
      setShipments(Array.isArray(data) ? data : []);
    } catch (error) {
      setListError(
        error.response?.data?.message ||
        'Unable to load shipments. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const openShipment = async (shipment) => {
    setSelectedShipment(shipment);
    setShipmentDetails(null);
    setDetailsLoading(true);
    setMessage(null);
    setReattemptDate('');
    setReattemptSlot('morning');

    setAddressForm({
      line1: shipment.address?.line1 || '',
      landmark: shipment.address?.landmark || '',
      city: shipment.address?.city || '',
      pincode: shipment.address?.pincode || ''
    });

    try {
      const details = await getShipmentDetails(shipment.awb);
      setShipmentDetails(details);
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Unable to load shipment details.'
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeShipment = () => {
    setSelectedShipment(null);
    setShipmentDetails(null);
    setMessage(null);
  };

  const refreshSelectedShipment = async () => {
    const details = await getShipmentDetails(selectedShipment.awb);
    setShipmentDetails(details);
    await fetchShipments();
  };

  const runAction = async (actionName, action) => {
    try {
      setActionLoading(actionName);
      setMessage(null);

      await action();
      await refreshSelectedShipment();

      setMessage({
        type: 'success',
        text: 'Action completed successfully.'
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text:
          error.response?.data?.message ||
          error.response?.data?.error ||
          'The action could not be completed.'
      });
    } finally {
      setActionLoading('');
    }
  };

  const handleReattempt = async (event) => {
    event.preventDefault();

    if (!reattemptDate) {
      setMessage({ type: 'error', text: 'Select a delivery date.' });
      return;
    }

    if (reattemptDate < dateMin || reattemptDate > dateMax) {
      setMessage({
        type: 'error',
        text: 'Choose a date within the next three days.'
      });
      return;
    }

    const date = new Date(`${reattemptDate}T00:00:00`);

    if (date.getDay() === 0) {
      setMessage({
        type: 'error',
        text: 'Delivery cannot be scheduled on Sunday.'
      });
      return;
    }

    await runAction('reattempt', () =>
      scheduleReattempt(selectedShipment.awb, {
        date: reattemptDate,
        slot: reattemptSlot,
        note: 'Customer delivery reattempt scheduled from operations dashboard'
      })
    );
  };

  const handleAddressUpdate = async (event) => {
    event.preventDefault();

    if (
      !addressForm.line1.trim() ||
      !addressForm.city.trim() ||
      !/^\d{6}$/.test(addressForm.pincode)
    ) {
      setMessage({
        type: 'error',
        text: 'Enter a valid address, city and 6-digit pincode.'
      });
      return;
    }

    await runAction('address', () =>
      updateShipmentAddress(selectedShipment.awb, {
        line1: addressForm.line1.trim(),
        landmark: addressForm.landmark.trim(),
        city: addressForm.city.trim(),
        pincode: addressForm.pincode.trim()
      })
    );
  };

  const handlePaymentConversion = async () => {
    if (shipmentDetails?.payment_mode !== 'COD') return;

    if (!window.confirm('Convert this COD shipment to prepaid?')) return;

    await runAction('payment', () =>
      convertToPrepaid(selectedShipment.awb)
    );
  };

  const handleRTO = async () => {
    if (!window.confirm('Are you sure you want to initiate RTO?')) return;

    await runAction('rto', () =>
      initiateRTO(selectedShipment.awb, selectedShipment.reason_code || 'CUSTOMER_REFUSED')
    );
  };

  const filteredShipments = useMemo(() => {
    return shipments.filter((shipment) => {
      const searchText = [
        shipment.awb,
        shipment.brand,
        shipment.customer?.name
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchText.includes(search.toLowerCase());

      const matchesReason =
        reasonFilter === 'ALL' ||
        shipment.reason_code === reasonFilter;

      return matchesSearch && matchesReason;
    });
  }, [shipments, search, reasonFilter]);

  const reasons = useMemo(
    () => [...new Set(shipments.map((item) => item.reason_code).filter(Boolean))],
    [shipments]
  );

  const isEligible =
    shipmentDetails?.status === 'NDR' &&
    !shipmentDetails?.opted_out;

  return (
    <div className="ndr-page">
      <div className="ndr-heading">
        <div>
          <span className="ndr-eyebrow">DELIVERY OPERATIONS</span>
          <h1>Shipments</h1>
          <p>Track failed deliveries and manage recovery actions.</p>
        </div>

        <button className="ndr-secondary-button" onClick={fetchShipments}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="ndr-toolbar">
        <div className="ndr-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search AWB, brand or customer..."
          />
        </div>

        <select
          value={reasonFilter}
          onChange={(event) => setReasonFilter(event.target.value)}
          aria-label="Filter by NDR reason"
        >
          <option value="ALL">All NDR reasons</option>
          {reasons.map((reason) => (
            <option key={reason} value={reason}>{reason}</option>
          ))}
        </select>
      </div>

      {/* <div className="ndr-table-card">
        {loading ? (
          <div className="ndr-loading">
            <Loader className="spin" size={22} />
            Loading shipments...
          </div>
        ) : (
          <div className="ndr-table-scroll">
            <table className="ndr-table">
              <thead>
                <tr>
                  <th>Shipment / AWB</th>
                  <th>Brand</th>
                  <th>Customer</th>
                  <th>NDR reason</th>
                  <th>Attempt</th>
                  <th>Payment</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {filteredShipments.map((shipment) => (
                  <tr key={shipment.awb}>
                    <td>
                      <strong>{shipment.awb}</strong>
                      <small>{shipment.ndr_id || 'NDR shipment'}</small>
                    </td>
                    <td>{shipment.brand || '—'}</td>
                    <td>{shipment.customer?.name || '—'}</td>
                    <td>
                      <span className="ndr-reason">
                        {shipment.reason_code || 'Unknown'}
                      </span>
                    </td>
                    <td>{shipment.attempt_no ?? '—'}</td>
                    <td>{shipment.payment_mode || '—'}</td>
                    <td>
                      <button
                        className="ndr-view-button"
                        onClick={() => openShipment(shipment)}
                      >
                        View details <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredShipments.length === 0 && (
                  <tr>
                    <td colSpan="7" className="ndr-empty">
                      No shipments match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div> */}
      <div className="ndr-table-card">
        {loading ? (
          <div className="ndr-loading">
            <Loader className="spin" size={22} />
            Loading shipments...
          </div>
        ) : listError ? (
          <div className="ndr-state">
            <AlertCircle size={28} />
            <h3>Unable to load shipments</h3>
            <p>{listError}</p>
            <button
              className="ndr-primary-button"
              onClick={fetchShipments}
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : shipments.length === 0 ? (
          <div className="ndr-state">
            <Package size={30} />
            <h3>No shipments available</h3>
            <p>There are currently no NDR shipments to display.</p>
          </div>
        ) : filteredShipments.length === 0 ? (
          <div className="ndr-state">
            <Search size={28} />
            <h3>No matching shipments</h3>
            <p>Try changing your search or NDR reason filter.</p>
            <button
              className="ndr-secondary-button"
              onClick={() => {
                setSearch('');
                setReasonFilter('ALL');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="ndr-table-scroll">
            <table className="ndr-table">
              <thead>
                <tr>
                  <th>Shipment / AWB</th>
                  <th>Brand</th>
                  <th>Customer</th>
                  <th>NDR reason</th>
                  <th>Attempt</th>
                  <th>Payment</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {filteredShipments.map((shipment) => (
                  <tr key={shipment.awb}>
                    <td>
                      <strong>{shipment.awb}</strong>
                      <small>{shipment.ndr_id || 'NDR shipment'}</small>
                    </td>
                    <td>{shipment.brand || '—'}</td>
                    <td>{shipment.customer?.name || '—'}</td>
                    <td>
                      <span className="ndr-reason">
                        {shipment.reason_code || 'Unknown'}
                      </span>
                    </td>
                    <td>{shipment.attempt_no ?? '—'}</td>
                    <td>{shipment.payment_mode || '—'}</td>
                    <td>
                      <button
                        className="ndr-view-button"
                        onClick={() => openShipment(shipment)}
                      >
                        View details <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedShipment && (
        <div className="ndr-modal-overlay" onClick={closeShipment}>
          <section
            className="ndr-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Shipment details"
          >
            <div className="ndr-modal-header">
              <div>
                <span className="ndr-eyebrow">SHIPMENT DETAILS</span>
                <h2>{selectedShipment.awb}</h2>
                <p>{selectedShipment.brand || 'Unknown brand'}</p>
              </div>
              <button className="ndr-close-button" onClick={closeShipment}>
                <X size={20} />
              </button>
            </div>

            {message && (
              <div className={`ndr-message ${message.type}`}>
                {message.type === 'success'
                  ? <CheckCircle size={17} />
                  : <AlertCircle size={17} />}
                {message.text}
              </div>
            )}

            {detailsLoading ? (
              <div className="ndr-loading">
                <Loader className="spin" size={22} />
                Loading shipment details...
              </div>
            ) : shipmentDetails ? (
              <div className="ndr-modal-content">
                <section className="ndr-detail-section">
                  <h3><Package size={17} /> Shipment information</h3>
                  <div className="ndr-detail-grid">
                    <Detail label="Brand" value={shipmentDetails.brand} />
                    <Detail label="Status" value={shipmentDetails.status} />
                    <Detail label="Payment" value={shipmentDetails.payment_mode} />
                    <Detail
                      label="COD amount"
                      value={`₹${shipmentDetails.cod_amount ?? 0}`}
                    />
                    <Detail
                      label="Next attempt"
                      value={
                        shipmentDetails.next_attempt &&
                        typeof shipmentDetails.next_attempt === 'object'
                          ? `${shipmentDetails.next_attempt.date || ''} ${shipmentDetails.next_attempt.slot || ''}`.trim()
                          : shipmentDetails.next_attempt || 'Not scheduled'
                      }
                    />
                    <Detail
                      label="Opted out"
                      value={shipmentDetails.opted_out ? 'Yes' : 'No'}
                    />
                  </div>
                </section>

                {isEligible && shipmentDetails.payment_mode === 'COD' && (
                  <section className="ndr-action-section">
                    <h3>Convert COD to prepaid</h3>
                    <p>Start prepaid conversion for this COD shipment.</p>
                    <button
                      className="ndr-primary-button"
                      onClick={handlePaymentConversion}
                      disabled={Boolean(actionLoading)}
                    >
                      {actionLoading === 'payment' ? 'Converting...' : 'Convert to prepaid'}
                    </button>
                  </section>
                )}

                <section className="ndr-detail-section">
                  <h3><MapPin size={17} /> Delivery address</h3>
                  <p>{shipmentDetails.address?.line1 || 'Address unavailable'}</p>
                  {shipmentDetails.address?.landmark && (
                    <p>Landmark: {shipmentDetails.address.landmark}</p>
                  )}
                  <p>
                    {shipmentDetails.address?.city || ''}{' '}
                    {shipmentDetails.address?.pincode || ''}
                  </p>
                </section>

                <section className="ndr-detail-section">
                  <h3>NDR information</h3>
                  <Detail label="Reason" value={selectedShipment.reason_code} />
                  <Detail
                    label="Courier remark"
                    value={selectedShipment.courier_remark || 'Not available'}
                  />
                  <Detail
                    label="Customer"
                    value={selectedShipment.customer?.name || 'Not available'}
                  />
                </section>

                {isEligible && (
                  <>
                    <section className="ndr-action-section">
                      <h3>Update delivery address</h3>
                      <form onSubmit={handleAddressUpdate}>
                        <FormField label="Address line">
                          <input
                            required
                            value={addressForm.line1}
                            onChange={(event) =>
                              setAddressForm({ ...addressForm, line1: event.target.value })
                            }
                            placeholder="House number, street, area"
                          />
                        </FormField>

                        <FormField label="Landmark">
                          <input
                            value={addressForm.landmark}
                            onChange={(event) =>
                              setAddressForm({ ...addressForm, landmark: event.target.value })
                            }
                            placeholder="Nearby landmark"
                          />
                        </FormField>

                        <div className="ndr-form-row">
                          <FormField label="City">
                            <input
                              required
                              value={addressForm.city}
                              onChange={(event) =>
                                setAddressForm({ ...addressForm, city: event.target.value })
                              }
                              placeholder="City"
                            />
                          </FormField>

                          <FormField label="Pincode">
                            <input
                              required
                              maxLength={6}
                              inputMode="numeric"
                              value={addressForm.pincode}
                              onChange={(event) =>
                                setAddressForm({
                                  ...addressForm,
                                  pincode: event.target.value.replace(/\D/g, '').slice(0, 6)
                                })
                              }
                              placeholder="6-digit pincode"
                            />
                          </FormField>
                        </div>

                        <button
                          className="ndr-primary-button"
                          disabled={Boolean(actionLoading)}
                        >
                          {actionLoading === 'address' ? 'Updating...' : 'Update address'}
                        </button>
                      </form>
                    </section>

                    <section className="ndr-action-section">
                      <h3><Calendar size={17} /> Schedule reattempt</h3>
                      <form onSubmit={handleReattempt}>
                        <FormField label="Delivery date">
                          <input
                            type="date"
                            required
                            min={dateMin}
                            max={dateMax}
                            value={reattemptDate}
                            onChange={(event) => setReattemptDate(event.target.value)}
                          />
                        </FormField>

                        <FormField label="Delivery slot">
                          <select
                            value={reattemptSlot}
                            onChange={(event) => setReattemptSlot(event.target.value)}
                          >
                            <option value="morning">Morning</option>
                            <option value="afternoon">Afternoon</option>
                            <option value="evening">Evening</option>
                          </select>
                        </FormField>

                        <button
                          className="ndr-primary-button"
                          disabled={Boolean(actionLoading)}
                        >
                          {actionLoading === 'reattempt' ? 'Scheduling...' : 'Schedule reattempt'}
                        </button>
                      </form>
                    </section>

                    <section className="ndr-action-section ndr-rto-section">
                      <h3>Return to origin</h3>
                      <p>Use this action only when the shipment should be returned.</p>
                      <button
                        className="ndr-danger-button"
                        onClick={handleRTO}
                        disabled={Boolean(actionLoading)}
                      >
                        {actionLoading === 'rto' ? 'Initiating RTO...' : 'Initiate RTO'}
                      </button>
                    </section>
                  </>
                )}

                <section className="ndr-detail-section">
                  <h3><Clock size={17} /> Shipment timeline</h3>
                  {shipmentDetails.timeline?.length ? (
                    <div className="ndr-timeline">
                      {shipmentDetails.timeline.map((item, index) => (
                        <div className="ndr-timeline-item" key={`${item.at}-${index}`}>
                          <span className="ndr-timeline-dot" />
                          <div>
                            <strong>{item.event || 'Shipment update'}</strong>
                            <p>{item.detail || ''}</p>
                            <small>
                              {item.at ? new Date(item.at).toLocaleString() : ''}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p>No timeline events available.</p>
                  )}
                </section>
              </div>
            ) : (
              <div className="ndr-state">
                <AlertCircle size={28} />
                <h3>Shipment details unavailable</h3>
                <p>We couldn't retrieve the latest shipment information.</p>

                <button
                  className="ndr-primary-button"
                  onClick={() => openShipment(selectedShipment)}
                >
                  <RefreshCw size={15} />
                  Retry
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="ndr-detail-item">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="ndr-form-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export default NdrShipments;
