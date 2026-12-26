'use client'

import { Input } from './input'
import { Button } from '@/components/ui/button'
import { addReport, type Impact } from '@/lib/reports'
import { MAP_CENTER } from '@/lib/sample-data'
import { useSession } from '@/lib/session'
import { ZONE_TYPES, type ZoneType } from '@/lib/types'
import { ZONE_META } from '@/lib/zone-meta'
import { MapPin, Navigation, X } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { distM } from './routing'
import { todayMY } from '@/lib/format'

type Point = { lat: number; lng: number }

const MAX_DISTANCE_KM = 25
const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const fieldClass = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm'

function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={htmlFor} className="text-xs font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      {error && (
        <p className="text-[11px] text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function ReportForm({
  point,
  onPoint,
  picking,
  onPickStart,
  onPickCancel,
  onDone,
  onCancel,
}: {
  point: Point | null
  onPoint: (p: Point | null) => void
  picking: boolean
  onPickStart: () => void
  onPickCancel: () => void
  onDone: (id: string) => void
  onCancel: () => void
}) {
  const session = useSession()
  const [today] = useState(() => todayMY())

  const [type, setType] = useState<ZoneType>('road-closure')
  const [roadName, setRoadName] = useState('')
  const [area, setArea] = useState('')
  const [impact, setImpact] = useState<Impact>('full')
  const [description, setDescription] = useState('')
  const [observedOn, setObservedOn] = useState(today)
  const [expectedEnd, setExpectedEnd] = useState('')
  const [alt, setAlt] = useState('')
  const [photo, setPhoto] = useState<string | undefined>()
  const [errors, setErrors] = useState<Record<string, string>>({})

  function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return setPhoto(undefined)
    if (!file.type.startsWith('image/')) {
      setErrors((x) => ({ ...x, photo: 'Choose an image file.' }))
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setErrors((x) => ({ ...x, photo: 'Photo must be under 2 MB.' }))
      return
    }
    setErrors((x) => {
      const { photo: _removed, ...rest } = x
      return rest
    })
    const reader = new FileReader()
    reader.onload = () => setPhoto(String(reader.result))
    reader.readAsDataURL(file)
  }

  function useMyLocation() {
    if (!navigator.geolocation) return setErrors((x) => ({ ...x, point: 'Location is not supported on this device.' }))
    navigator.geolocation.getCurrentPosition(
      (pos) => onPoint({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setErrors((x) => ({ ...x, point: 'Could not get your location.' })),
    )
  }

  function validate() {
    const e: Record<string, string> = {}
    if (roadName.trim().length < 3) e.roadName = 'Enter the road or place name.'
    if (!point) e.point = 'Pick the location on the map.'
    else if (distM(point, { lat: MAP_CENTER[0], lng: MAP_CENTER[1] }) > MAX_DISTANCE_KM * 1000)
      e.point = 'This pin is too far from the Mutiara Line area.'
    if (description.trim().length < 15) e.description = 'Describe what you saw (at least 15 characters).'
    if (!observedOn) e.observedOn = 'Enter the date you saw it.'
    else if (observedOn > today) e.observedOn = 'The date cannot be in the future.'
    if (expectedEnd && expectedEnd < observedOn) e.expectedEnd = 'End date must be after the date seen.'
    if (errors.photo) e.photo = errors.photo
    return e
  }

  function submit(ev: FormEvent) {
    ev.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length || !point) return
    const saved = addReport(session, {
      type,
      roadName: roadName.trim(),
      area: area.trim(),
      lat: point.lat,
      lng: point.lng,
      impact,
      description: description.trim(),
      observedOn,
      expectedEnd: expectedEnd || undefined,
      alternativeRoute: alt.trim() || undefined,
      photo,
    })
    if (!saved) return setErrors({ form: 'Log in to submit a report.' })
    onDone(saved.id)
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3" noValidate>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Report a closure or works</p>
        <button type="button" onClick={onCancel} aria-label="Close form" className="text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      </div>

      <Field label="What is it?" htmlFor="rep-type">
        <select id="rep-type" value={type} onChange={(e) => setType(e.target.value as ZoneType)} className={fieldClass}>
          {ZONE_TYPES.map((t) => (
            <option key={t} value={t}>
              {ZONE_META[t].label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Road or place name" htmlFor="rep-road" error={errors.roadName}>
        <Input id="rep-road" value={roadName} onChange={(e) => setRoadName(e.target.value)} placeholder="Jalan Contoh 2" />
      </Field>

      <Field label="Location on map" error={errors.point} hint="Drop a pin as close to the spot as you can.">
        {point ? (
          <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3 py-2 text-xs">
            <span className="tabular-nums">
              {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
            </span>
            <button type="button" onClick={() => onPoint(null)} className="text-primary hover:underline">
              Change
            </button>
          </div>
        ) : picking ? (
          <div className="flex items-center justify-between gap-2 rounded-md border border-primary/50 bg-primary/5 px-3 py-2 text-xs">
            <span>Click the map to drop the pin…</span>
            <button type="button" onClick={onPickCancel} className="text-primary hover:underline">
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onPickStart}>
              <MapPin />
              Pick on map
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
              <Navigation />
              I'm here
            </Button>
          </div>
        )}
      </Field>

      <Field label="How much is blocked?" htmlFor="rep-impact">
        <select id="rep-impact" value={impact} onChange={(e) => setImpact(e.target.value as Impact)} className={fieldClass}>
          <option value="full">Fully closed</option>
          <option value="partial">Partly open (lane closed)</option>
          <option value="unknown">Not sure</option>
        </select>
      </Field>

      <Field label="What did you see?" htmlFor="rep-desc" error={errors.description}>
        <textarea
          id="rep-desc"
          rows={3}
          maxLength={400}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Barriers across the road, cars turned back at the junction…"
          className={fieldClass}
        />
      </Field>

      <div className="grid grid-cols-2 gap-2">
        <Field label="Date seen" htmlFor="rep-seen" error={errors.observedOn}>
          <input id="rep-seen" type="date" max={today} value={observedOn} onChange={(e) => setObservedOn(e.target.value)} className={fieldClass} />
        </Field>
        <Field label="Expected end (optional)" htmlFor="rep-end" error={errors.expectedEnd}>
          <input id="rep-end" type="date" min={observedOn} value={expectedEnd} onChange={(e) => setExpectedEnd(e.target.value)} className={fieldClass} />
        </Field>
      </div>

      <Field label="Alternative route (optional)" htmlFor="rep-alt">
        <Input id="rep-alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Use Jalan Contoh instead" />
      </Field>

      <Field label="Photo (optional)" htmlFor="rep-photo" error={errors.photo} hint="A photo helps others verify your report. Max 2 MB.">
        <input id="rep-photo" type="file" accept="image/*" onChange={onPhoto} className="text-xs" />
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Preview of your photo" className="mt-1 max-h-28 rounded-md border border-border object-cover" />
        )}
      </Field>

      {errors.form && (
        <p className="text-xs text-destructive" role="alert">
          {errors.form}
        </p>
      )}

      <div className="flex gap-2">
        <Button type="submit" size="sm" className="flex-1">
          Submit report
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}