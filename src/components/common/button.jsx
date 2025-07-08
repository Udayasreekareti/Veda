
export default function Button({ title, type, btnType, onClick, disabled }) {
    return (
        <button
            type={type}
            className={`${disabled ? "opacity-50 cursor-not-allowed" : "opacity-100"} ${btnType === "cancel" ?
                "rounded-md border items-center border-gray-300 bg-white py-2 px-4 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 mr-3"
                : "inline-flex justify-center items-center rounded-md border border-transparent bg-orange-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"}`}
            onClick={onClick}
            disabled={disabled}
        >
            <span className="capitalize">{title}</span>
        </button>
    )
}