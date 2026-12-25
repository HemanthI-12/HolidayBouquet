export function sealEnvelope(){
    const envelope = document.querySelector("#envelope");
    const received = document.querySelector("#received");
    document.body.classList.remove("opened");
    received.hidden = true;
    envelope.hidden = false;

    envelope.addEventListener("click", () => {
        envelope.disabled = true;
        envelope.classList.add("opening");
        setTimeout(() => {
            envelope.hidden = true;
            document.body.classList.add("opened");
            received.hidden = false;
            document.querySelector("#greeting").focus();
        }, 900);
    });
}
