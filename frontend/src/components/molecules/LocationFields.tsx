import { Building2, MapPin } from 'lucide-react'
import { useI18n } from '@/lib/language'
import { regions, type Address, type Provider, type Region } from '@/demo/model'
import { formatAddress, validCoordinates } from '@/demo/locations'
import { Field, SelectField } from './Fields'
import { DirectionsLink } from './DirectionsLink'

type Addresses = Pick<Provider, 'serviceAddress' | 'companyAddress'>
const blank: Address = { postalCode: '', town: '', street: '' }
export function locationDraft(initial?: Addresses) {
  const { coordinates, ...service } = initial?.serviceAddress ?? { ...blank, coordinates: undefined }
  const company = initial?.companyAddress ?? blank
  return {
    service,
    company,
    same: initial ? formatAddress(service) === formatAddress(company) : false,
    lat: coordinates?.lat.toString() ?? '',
    lng: coordinates?.lng.toString() ?? '',
  }
}
type Draft = ReturnType<typeof locationDraft>
function trimmed(address: Address) {
  return {
    postalCode: address.postalCode.trim(),
    town: address.town.trim(),
    street: address.street.trim(),
  }
}
function complete(address: Address) {
  return /^[1-9]\d{3}$/.test(address.postalCode) && !!address.town && !!address.street
}
function parseCoordinate(text: string) {
  const value = text.trim().replace(',', '.')
  return /^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value) ? Number(value) : NaN
}
function point(draft: Draft) {
  if (!draft.lat && !draft.lng) return undefined
  return { lat: parseCoordinate(draft.lat), lng: parseCoordinate(draft.lng) }
}
export function readLocations(draft: Draft): Addresses | undefined {
  const service = trimmed(draft.service)
  const company = trimmed(draft.same ? draft.service : draft.company)
  const coordinates = point(draft)
  if (!complete(service) || !complete(company) || (coordinates && !validCoordinates(coordinates))) return
  return { serviceAddress: { ...service, coordinates }, companyAddress: company }
}

function AddressFields({ address, onChange }: { address: Address; onChange: (next: Address) => void }) {
  const { t } = useI18n()
  return (
    <>
      <div className="address-pair">
        <Field
          label={t('Irányítószám')}
          inputMode="numeric"
          pattern="[1-9][0-9]{3}"
          title={t('Négyjegyű irányítószám')}
          maxLength={4}
          required
          value={address.postalCode}
          onChange={(e) => onChange({ ...address, postalCode: e.target.value })}
        />
        <Field
          label={t('Település')}
          required
          pattern=".*\S.*"
          maxLength={70}
          value={address.town}
          onChange={(e) => onChange({ ...address, town: e.target.value })}
        />
      </div>
      <Field
        label={t('Utca, házszám')}
        required
        pattern=".*\S.*"
        maxLength={140}
        value={address.street}
        onChange={(e) => onChange({ ...address, street: e.target.value })}
      />
    </>
  )
}

export function LocationFields({
  draft,
  update,
  region,
  changeRegion,
}: {
  draft: Draft
  update: (next: Draft) => void
  region: Region
  changeRegion: (region: Region) => void
}) {
  const { t } = useI18n()
  const coords = point(draft)
  const invalid = !!coords && !validCoordinates(coords)
  const address = trimmed(draft.service)
  return (
    <div className="address-fields">
      <fieldset>
        <legend>
          <MapPin size={18} />
          {t('Szolgáltatási cím')}
        </legend>
        <p>{t('Ezt a címet látják a vendégek. Ide vezet a navigáció.')}</p>
        <AddressFields
          address={draft.service}
          onChange={(service) => update({ ...draft, service, lat: '', lng: '' })}
        />
        <SelectField
          label={t('Régió')}
          value={region}
          onChange={(e) => changeRegion(e.target.value as Region)}
        >
          {regions.map((r) => (
            <option key={r} value={r}>
              {t(r)}
            </option>
          ))}
        </SelectField>
        <div className="gps-fields">
          <div>
            <b>{t('GPS-koordináták')}</b> <span>{t('(opcionális)')}</span>
          </div>
          <div className="address-pair">
            <Field
              label={t('Szélesség')}
              placeholder="46.957326"
              inputMode="decimal"
              maxLength={20}
              autoComplete="off"
              required={!!draft.lng}
              value={draft.lat}
              onChange={(e) => update({ ...draft, lat: e.target.value })}
            />
            <Field
              label={t('Hosszúság')}
              placeholder="17.887586"
              inputMode="decimal"
              maxLength={20}
              autoComplete="off"
              required={!!draft.lat}
              value={draft.lng}
              onChange={(e) => update({ ...draft, lng: e.target.value })}
            />
          </div>
          {invalid ? (
            <p className="location-error" role="alert">
              {t(
                'Mindkét koordinátát add meg. Szélesség: −90 és 90 között, hosszúság: −180 és 180 között.',
              )}
            </p>
          ) : (
            <p>
              {t(
                'Ha nincs koordináta, a térkép a címet használja. Címmódosításkor a korábbi koordináták törlődnek.',
              )}
            </p>
          )}
          {!invalid && complete(address) && (
            <DirectionsLink
              address={{ ...address, coordinates: coords }}
              name={t('Szolgáltatási cím')}
            />
          )}
        </div>
      </fieldset>
      <fieldset>
        <legend>
          <Building2 size={18} />
          {t('Céges cím (székhely)')}
        </legend>
        <label className="same-address">
          <input
            type="checkbox"
            checked={draft.same}
            onChange={(e) => update({ ...draft, same: e.target.checked })}
          />
          {t('Megegyezik a szolgáltatási címmel')}
        </label>
        {draft.same ? (
          <p>{formatAddress(draft.service)}</p>
        ) : (
          <AddressFields address={draft.company} onChange={(company) => update({ ...draft, company })} />
        )}
      </fieldset>
    </div>
  )
}
