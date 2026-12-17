import { useEffect, useState } from 'react';
import { DocAnchorItemType } from '@/types/docs';
import { useRouter } from 'next/router';

export const useActivateAnchorWhenScroll = ({
  articleContainer,
  anchorList,
}: {
  articleContainer: React.MutableRefObject<HTMLDivElement | null>;
  anchorList: DocAnchorItemType[];
}) => {
  const { asPath } = useRouter();
  const [activeAnchor, setActiveAnchor] = useState('');

  useEffect(() => {
    const container = articleContainer.current;
    if (!container) return;

    const anchorIds = new Set(anchorList.map(anchor => anchor.href));
    const headings = [...container.querySelectorAll<HTMLElement>(
      'h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]'
    )].filter(heading => anchorIds.has(heading.id));

    const updateActiveAnchor = () => {
      const scrollPadding = getComputedStyle(document.documentElement).scrollPaddingTop;
      const threshold = (Number.parseFloat(scrollPadding) || 0) + 12;
      let current = '';
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > threshold) break;
        current = heading.id;
      }
      setActiveAnchor(current);
    };

    updateActiveAnchor();
    window.addEventListener('scroll', updateActiveAnchor, { passive: true });
    window.addEventListener('resize', updateActiveAnchor);
    window.addEventListener('hashchange', updateActiveAnchor);
    return () => {
      window.removeEventListener('scroll', updateActiveAnchor);
      window.removeEventListener('resize', updateActiveAnchor);
      window.removeEventListener('hashchange', updateActiveAnchor);
    };
  }, [articleContainer, anchorList, asPath]);

  return activeAnchor;
};

// generate anchor list on the top of the faq pages
export const useGenAnchor = (version: string, editPath: string) => {
  useEffect(() => {
    const insertAnchors = (anchors: string) => {
      const firstElement = document.querySelector('h1');

      firstElement.insertAdjacentHTML('afterend', anchors);
    };

    const getAnchorsFromInfo = (
      info: {
        id: string;
        title: string;
      }[]
    ) => {
      const items = info
        .map(
          item =>
            `<li>
              <a href=${item.id}>
                ${item.title}
              </a>
            </li>`
        )
        .join('\n');
      const tpl = `
      <ul id="auto-anchors">
        ${items}
      </ul>
    `;
      return tpl;
    };

    if (editPath && editPath.includes('faq')) {
      const faqHeadersElements = document.querySelectorAll('h4');
      if (faqHeadersElements.length > 0) {
        const info = Array.from(faqHeadersElements).map(element => ({
          id: `#${element.id}`,
          title: element.innerHTML,
        }));

        const anchors = getAnchorsFromInfo(info);

        insertAnchors(anchors);
      }
    }
  }, [editPath, version]);
};
