const LandImageCredit = ({ credit, className = '' }) => {
  if (!credit) return null;

  return (
    <span className={className}>
      Photo:{' '}
      <a
        href={credit.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        className="underline underline-offset-2"
      >
        {credit.author}
      </a>
      {' · '}
      <a
        href={credit.licenseUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => event.stopPropagation()}
        className="underline underline-offset-2"
      >
        {credit.license}
      </a>
    </span>
  );
};

export default LandImageCredit;
