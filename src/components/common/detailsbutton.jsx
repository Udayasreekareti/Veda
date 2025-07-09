export default function DetailsButton({ onClick, color, children }) {
    const buttonClasses = `text-${color}-600 hover:text-${color}-900`;
    return (
        <button onClick={onClick} className={buttonClasses}>
            {children}
        </button>
    );
}