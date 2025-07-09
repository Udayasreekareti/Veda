function classNames(...classes) {
    return classes.filter(Boolean).join(" ");
}
export default function ButtonTab({ style, tabs, onTabClick, screen, orangeColor }) {
    return (
        <div className={style}>
            <nav className="flex space-x-4" aria-label="Tabs">
                {tabs.map((tab, index) => (
                    <a key={index} onClick={() => onTabClick(tab.target)} className={classNames(tab.target === screen ? `${orangeColor ? "bg-orange-400 text-white border border-orange-400" : "bg-orange-100 text-orange-700 hide-on-print"}` : `text-gray-500 hover:text-gray-700 hide-on-print ${orangeColor ? "border border-gray-200" : ""}`, "px-3 py-2 font-medium text-sm rounded-md capitalize hide-on-print")} aria-current={tab.current ? "page" : undefined}>
                        {tab.name}
                    </a>
                ))}
            </nav>
        </div>
    );
}
