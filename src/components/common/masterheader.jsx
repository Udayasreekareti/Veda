'use client';
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/solid";
import { useEffect } from "react";

export default function MasterHeader(props) {
    const { title, inputRef, searchText, setSearchText } = props;
    const onEnterPress = (e) => {
        if (e.key === "Enter") {
            if (inputRef.current.value.length > 2) {
                setSearchText(inputRef.current.value);
            } else {
                setSearchText("");
            }
        }
    };

    const deleteSearch = () => {
        inputRef.current.value = "";
        if (searchText?.length >= 1) {
            setSearchText("");
        }
    };

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.value = searchText;
        }
    }, [inputRef, searchText]);
    return (
        <div className="flex-col sm:flex-row sm:gap-10 flex gap-5 sm:items-center">
            <h1 className="text-2xl font-semibold text-gray-900 capitalize">{`${title}`}</h1>
            <div className="relative border border-gray-400 rounded-md p-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-1">
                    <MagnifyingGlassIcon className="h-5 fill-slate-400" />
                </div>
                <input
                    type="text"
                    placeholder={"Search By Name"}
                    name="searchbox"
                    className="block w-full rounded-md border-gray-300 pl-8 focus:border-red-500 focus:ring-red-500 sm:text-sm"
                    ref={inputRef}
                    onKeyDown={onEnterPress}
                />
                <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                    <XMarkIcon className="h-4 fill-slate-400 hover:cursor-pointer" onClick={deleteSearch} />
                </div>
            </div>
        </div>
    );
}