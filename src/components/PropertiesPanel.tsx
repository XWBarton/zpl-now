import { useLabelStore, type LabelElement, type Rotation } from '../store/labelStore';
import { useActiveProfile, useProfileStore } from '../store/profileStore';
import { dotsToPt } from '../utils/units';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

function NumberInput(props: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  disabled?: boolean;
}) {
  return (
    <input
      type="number"
      value={props.value}
      step={props.step ?? 0.5}
      min={props.min}
      disabled={props.disabled}
      onChange={(e) => {
        const v = Number(e.target.value);
        if (!Number.isNaN(v)) props.onChange(v);
      }}
    />
  );
}

function ElementProperties({ element }: { element: LabelElement }) {
  const { updateElement, removeElement } = useLabelStore();
  const profile = useActiveProfile();
  const set = (patch: Partial<LabelElement>) => updateElement(element.id, patch);

  return (
    <div className="props-body">
      <div className="props-section-title">
        {element.type.charAt(0).toUpperCase() + element.type.slice(1)}
      </div>
      <Field label="X (mm)">
        <NumberInput value={element.xMm} onChange={(v) => set({ xMm: v })} />
      </Field>
      <Field label="Y (mm)">
        <NumberInput value={element.yMm} onChange={(v) => set({ yMm: v })} />
      </Field>
      <Field label="Rotation">
        <select
          value={element.rotation}
          onChange={(e) => set({ rotation: Number(e.target.value) as Rotation })}
        >
          {[0, 90, 180, 270].map((r) => (
            <option key={r} value={r}>
              {r}°
            </option>
          ))}
        </select>
      </Field>

      {element.type === 'text' && (
        <>
          <Field label="Text">
            <input
              type="text"
              value={element.text}
              onChange={(e) => set({ text: e.target.value })}
            />
          </Field>
          <Field
            label={`Size (dots, ≈${dotsToPt(element.fontSizeDots, profile.dpmm).toFixed(1)}pt)`}
          >
            <NumberInput
              value={element.fontSizeDots}
              step={1}
              min={8}
              onChange={(v) => set({ fontSizeDots: v })}
            />
          </Field>
          <Field label="Bold">
            <input
              type="checkbox"
              checked={element.bold}
              onChange={(e) => set({ bold: e.target.checked })}
            />
          </Field>
        </>
      )}

      {element.type === 'barcode' && (
        <>
          <Field label="Type">
            <select
              value={element.barcodeType}
              onChange={(e) => set({ barcodeType: e.target.value as never })}
            >
              <option value="code128">Code 128</option>
              <option value="code39">Code 39</option>
              <option value="qr">QR</option>
              <option value="datamatrix">Data Matrix</option>
            </select>
          </Field>
          <Field label="Data">
            <input
              type="text"
              value={element.data}
              onChange={(e) => set({ data: e.target.value })}
            />
          </Field>
          <Field label="Height (mm)">
            <NumberInput value={element.heightMm} onChange={(v) => set({ heightMm: v })} />
          </Field>
          <Field label="Module (dots)">
            <NumberInput
              value={element.moduleDots}
              step={1}
              min={1}
              onChange={(v) => set({ moduleDots: v })}
            />
          </Field>
          <Field label="Human-readable">
            <input
              type="checkbox"
              checked={element.humanReadable}
              onChange={(e) => set({ humanReadable: e.target.checked })}
            />
          </Field>
        </>
      )}

      {element.type === 'line' && (
        <>
          <Field label="Orientation">
            <select
              value={element.orientation}
              onChange={(e) => set({ orientation: e.target.value as never })}
            >
              <option value="horizontal">Horizontal</option>
              <option value="vertical">Vertical</option>
            </select>
          </Field>
          <Field label="Length (mm)">
            <NumberInput value={element.lengthMm} onChange={(v) => set({ lengthMm: v })} />
          </Field>
          <Field label="Thickness (dots)">
            <NumberInput
              value={element.thicknessDots}
              step={1}
              min={1}
              onChange={(v) => set({ thicknessDots: v })}
            />
          </Field>
        </>
      )}

      {element.type === 'box' && (
        <>
          <Field label="Width (mm)">
            <NumberInput value={element.widthMm} onChange={(v) => set({ widthMm: v })} />
          </Field>
          <Field label="Height (mm)">
            <NumberInput value={element.heightMm} onChange={(v) => set({ heightMm: v })} />
          </Field>
          <Field label="Border (dots)">
            <NumberInput
              value={element.borderDots}
              step={1}
              min={1}
              onChange={(v) => set({ borderDots: v })}
            />
          </Field>
          <Field label="Fill">
            <input
              type="checkbox"
              checked={element.fill}
              onChange={(e) => set({ fill: e.target.checked })}
            />
          </Field>
        </>
      )}

      <button className="btn btn-small btn-danger" onClick={() => removeElement(element.id)}>
        Delete element
      </button>
    </div>
  );
}

/** Shown when no element is selected: profile details + offset calibration. */
function ProfileCalibration() {
  const profile = useActiveProfile();
  const { updateProfile, duplicateProfile } = useProfileStore();
  const set = (patch: Parameters<typeof updateProfile>[1]) => updateProfile(profile.id, patch);

  const nudge = (key: 'topOffsetDots' | 'leftOffsetDots', delta: number) =>
    set({ [key]: Math.max(0, profile[key] + delta) });

  return (
    <div className="props-body">
      <div className="props-section-title">Profile: {profile.name}</div>
      {profile.notes && <p className="props-notes">{profile.notes}</p>}

      <div className="props-subtitle">Calibration (dots)</div>
      {(['topOffsetDots', 'leftOffsetDots'] as const).map((key) => (
        <div className="field" key={key}>
          <span className="field-label">
            {key === 'topOffsetDots' ? 'Top offset' : 'Left offset'}
          </span>
          <div className="nudge-row">
            <button className="btn btn-small" onClick={() => nudge(key, -1)}>
              −1
            </button>
            <span className="nudge-value">{profile[key]}</span>
            <button className="btn btn-small" onClick={() => nudge(key, 1)}>
              +1
            </button>
          </div>
        </div>
      ))}

      <div className="props-subtitle">Dimensions (mm)</div>
      {(
        [
          ['labelWidthMm', 'Label width'],
          ['labelHeightMm', 'Label height'],
          ['printableWidthMm', 'Printable width'],
          ['printableHeightMm', 'Printable height'],
          ['gapMm', 'Gap'],
        ] as const
      ).map(([key, label]) => (
        <Field key={key} label={label}>
          <NumberInput
            value={profile[key]}
            disabled={profile.isBuiltin}
            onChange={(v) => set({ [key]: v })}
          />
        </Field>
      ))}
      {profile.isBuiltin && (
        <p className="props-notes">
          Built-in dimensions are locked — duplicate the profile to edit them. Offsets are
          always adjustable for calibration.
        </p>
      )}
      <button className="btn btn-small" onClick={() => duplicateProfile(profile.id)}>
        Duplicate profile
      </button>
    </div>
  );
}

export default function PropertiesPanel() {
  const { elements, selectedId } = useLabelStore();
  const selected = elements.find((el) => el.id === selectedId);
  return (
    <div className="props-panel">
      {selected ? <ElementProperties element={selected} /> : <ProfileCalibration />}
    </div>
  );
}
