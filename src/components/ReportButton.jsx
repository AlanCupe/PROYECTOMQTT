export default function ReportButton({ onClick }) {
    return <button type="button" className="report-button" onClick={onClick}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M3 4h18l-7 8v5l-4 3v-8Z" />
        </svg>
        <span>Filtrar y descargar</span>
    </button>;
}
