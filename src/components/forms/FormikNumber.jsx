import { InputNumber } from 'antd'
import { useField } from 'formik'
import FormikItem from './FormikItem'

const withCommas = (value) => {
  const [whole, decimals] = String(value ?? '').split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, ',')
  return decimals === undefined ? grouped : `${grouped}.${decimals}`
}
const MONEY_PROPS = {
  prefix: 'Rs.',
  formatter: withCommas,
  parser: (text) => text.replace(/[^\d.-]/g, ''),
}

/** Number input. Set `money` for rupee amounts. */
export default function FormikNumber({ name, label, required, extra, money, ...inputProps }) {
  const [field, meta, helpers] = useField(name)
  const error = meta.touched && meta.error

  return (
    <FormikItem name={name} label={label} required={required} error={error} extra={extra}>
      <InputNumber
        id={name}
        value={field.value}
        onChange={(value) => helpers.setValue(value)}
        onBlur={() => helpers.setTouched(true)}
        controls={false}
        aria-invalid={Boolean(error)}
        style={{ width: '100%' }}
        {...(money ? MONEY_PROPS : {})}
        {...inputProps}
      />
    </FormikItem>
  )
}
