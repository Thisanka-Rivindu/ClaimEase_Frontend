import { Alert, Button, Modal, Typography } from 'antd'

/** Shows a temporary password. It cannot be shown again, so only the Done button closes this. */
export default function TemporaryPasswordModal({ result, onClose }) {
  return (
    <Modal
      open={Boolean(result)}
      title="Temporary password"
      closable={false}
      maskClosable={false}
      keyboard={false}
      footer={
        <Button type="primary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <p>
        Give this password to {result?.user.fullName}. They log in with {result?.user.email} and then choose their own.
      </p>
      <Typography.Paragraph
        code
        copyable={{ text: result?.temporaryPassword, tooltips: ['Copy password', 'Copied'] }}
        style={{ fontSize: 20 }}
      >
        {result?.temporaryPassword}
      </Typography.Paragraph>
      <Alert type="warning" showIcon message="You will not be able to see this password again." />
    </Modal>
  )
}
